<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditoriaDatoPersonal;
use App\Models\Medico;
use App\Models\Notificacion;
use App\Models\Paciente;
use App\Models\SolicitudCambioPerfil;
use App\Support\DocumentMasker;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SolicitudCambioController extends Controller
{
    /**
     * Solicita permiso previo del paciente o profesional para que el administrador pueda editar sus datos.
     */
    public function solicitarPermiso(Request $request): JsonResponse
    {
        $admin = $request->user();
        if (! $admin || ! $admin->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $data = $request->validate([
            'entidad_tipo' => ['required', 'string', 'in:paciente,medico'],
            'entidad_id' => ['required', 'integer'],
            'motivo' => ['nullable', 'string', 'max:255'],
        ]);

        if ($data['entidad_tipo'] === 'paciente') {
            $entidad = Paciente::with('user')->findOrFail($data['entidad_id']);
        } else {
            $entidad = Medico::with('user')->findOrFail($data['entidad_id']);
        }

        $userAfectadoId = $entidad->user_id;
        $ahora = Carbon::now('America/Bogota');

        // Expirar pendientes vencidas
        SolicitudCambioPerfil::where('user_afectado_id', $userAfectadoId)
            ->where('estado', 'pendiente')
            ->where('expira_en', '<=', $ahora)
            ->update(['estado' => 'expirada', 'respondido_en' => $ahora]);

        $existente = SolicitudCambioPerfil::where('admin_solicitante_id', $admin->id)
            ->where('entidad_tipo', $data['entidad_tipo'])
            ->where('entidad_id', $entidad->id)
            ->whereIn('estado', ['pendiente', 'aprobada'])
            ->orderByDesc('id')
            ->first();

        if ($existente) {
            return response()->json([
                'success' => true,
                'ya_existia' => true,
                'message' => $existente->estado === 'aprobada'
                    ? 'Ya tienes autorización vigente para editar este perfil.'
                    : 'Ya existe una solicitud pendiente esperando respuesta del usuario.',
                'solicitud' => $existente->toFrontendArray(),
            ]);
        }

        $motivo = trim((string) ($data['motivo'] ?? ''));
        $detallePropuesto = $motivo !== ''
            ? "Permitir edición de datos ({$motivo})"
            : 'Permitir al administrador editar tus datos personales';

        $solicitud = DB::transaction(function () use ($userAfectadoId, $admin, $data, $entidad, $detallePropuesto, $ahora, $request) {
            $sol = SolicitudCambioPerfil::create([
                'user_afectado_id' => $userAfectadoId,
                'admin_solicitante_id' => $admin->id,
                'entidad_tipo' => $data['entidad_tipo'],
                'entidad_id' => $entidad->id,
                'cambios_propuestos' => [
                    [
                        'campo' => 'permiso_edicion',
                        'etiqueta' => 'Permiso para editar perfil',
                        'anterior' => 'Sin autorización',
                        'propuesto' => $detallePropuesto,
                    ],
                ],
                'estado' => 'pendiente',
                'expira_en' => $ahora->copy()->addHours(48),
            ]);

            Notificacion::create([
                'user_id' => $userAfectadoId,
                'titulo' => 'Solicitud de permiso para editar tus datos',
                'mensaje' => "{$admin->name} solicita tu autorización para editar tus datos personales. Acepta o rechaza desde la campana de notificaciones.",
            ]);

            AuditoriaDatoPersonal::create([
                'user_afectado_id' => $userAfectadoId,
                'actor_id' => $admin->id,
                'accion' => 'permiso_edicion_solicitado',
                'campo' => 'permiso_edicion',
                'valor_anterior' => 'bloqueado',
                'valor_nuevo' => $detallePropuesto,
                'solicitud_id' => $sol->id,
                'ip_address' => $request->ip(),
                'created_at' => $ahora,
            ]);

            return $sol;
        });

        return response()->json([
            'success' => true,
            'message' => 'Solicitud de permiso enviada al usuario. Se habilitará la edición cuando la acepte.',
            'solicitud' => $solicitud->toFrontendArray(),
        ], 201);
    }

    /**
     * Lista las solicitudes de cambio de datos personales del usuario autenticado
     * (expirando automáticamente las que superaron el plazo de 48 horas).
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        $this->expirarVencidas($user->id, $request->ip());

        $solicitudes = SolicitudCambioPerfil::with('adminSolicitante')
            ->where('user_afectado_id', $user->id)
            ->orderByDesc('id')
            ->limit(20)
            ->get()
            ->map(fn (SolicitudCambioPerfil $s) => $s->toFrontendArray());

        return response()->json([
            'success' => true,
            'data' => $solicitudes,
        ]);
    }

    /**
     * Aprueba y aplica una solicitud pendiente de cambio de datos personales.
     */
    public function aprobar(Request $request, SolicitudCambioPerfil $solicitud): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        if ($solicitud->user_afectado_id !== $user->id) {
            return response()->json([
                'success' => false,
                'error' => 'No tienes permiso para responder a esta solicitud.',
            ], 403);
        }

        if ($solicitud->estado !== 'pendiente') {
            return response()->json([
                'success' => false,
                'error' => "Esta solicitud ya fue {$solicitud->estado}.",
            ], 400);
        }

        $ahora = Carbon::now('America/Bogota');
        if ($solicitud->expira_en && $solicitud->expira_en->isPast()) {
            $solicitud->update([
                'estado' => 'expirada',
                'respondido_en' => $ahora,
            ]);

            $this->registrarAuditoria($solicitud, $user->id, 'solicitud_expirada', $request->ip());

            return response()->json([
                'success' => false,
                'error' => 'El plazo de autorización (48 horas) expiró y la solicitud fue cerrada sin aplicar cambios.',
            ], 400);
        }

        $esSoloPermiso = collect($solicitud->cambios_propuestos ?? [])
            ->contains(fn (array $item) => ($item['campo'] ?? '') === 'permiso_edicion');

        DB::transaction(function () use ($solicitud, $user, $ahora, $request, $esSoloPermiso) {
            if (! $esSoloPermiso) {
                $cambios = collect($solicitud->cambios_propuestos ?? []);
                $valores = $cambios->mapWithKeys(fn (array $item) => [$item['campo'] => $item['propuesto']])->all();

                if ($solicitud->entidad_tipo === 'paciente') {
                    $paciente = Paciente::with('user')->findOrFail($solicitud->entidad_id);
                    $userAfectado = $paciente->user;

                    $userUpdates = [];
                    if (array_key_exists('nombre', $valores)) {
                        $userUpdates['nombre'] = $valores['nombre'];
                    }
                    if (array_key_exists('apellido', $valores)) {
                        $userUpdates['apellido'] = $valores['apellido'];
                    }
                    if (isset($userUpdates['nombre']) || isset($userUpdates['apellido'])) {
                        $nuevoNombre = $userUpdates['nombre'] ?? $userAfectado->nombre;
                        $nuevoApellido = $userUpdates['apellido'] ?? $userAfectado->apellido;
                        $userUpdates['name'] = trim($nuevoNombre . ' ' . $nuevoApellido);
                    }
                    if (array_key_exists('correo', $valores)) {
                        $userUpdates['email'] = mb_strtolower(trim((string) $valores['correo']));
                    }
                    if (! empty($userUpdates)) {
                        $userAfectado->update($userUpdates);
                    }

                    $pacUpdates = [];
                    foreach (['tipo_documento', 'numero_documento', 'telefono', 'fecha_nacimiento'] as $campo) {
                        if (array_key_exists($campo, $valores)) {
                            $pacUpdates[$campo] = $valores[$campo];
                        }
                    }
                    if (! empty($pacUpdates)) {
                        $paciente->update($pacUpdates);
                    }
                } elseif ($solicitud->entidad_tipo === 'medico') {
                    $medico = Medico::with('user')->findOrFail($solicitud->entidad_id);
                    $userAfectado = $medico->user;

                    $userUpdates = [];
                    if (array_key_exists('nombre', $valores)) {
                        $partes = preg_split('/\s+/', trim((string) $valores['nombre']), 2);
                        $userUpdates['nombre'] = $partes[0] ?? $valores['nombre'];
                        $userUpdates['apellido'] = $partes[1] ?? '';
                        $userUpdates['name'] = trim((string) $valores['nombre']);
                    }
                    if (array_key_exists('correo', $valores)) {
                        $userUpdates['email'] = mb_strtolower(trim((string) $valores['correo']));
                    }
                    if (! empty($userUpdates)) {
                        $userAfectado->update($userUpdates);
                    }

                    $medUpdates = [];
                    foreach (['especialidad_id', 'tarjeta_profesional', 'consultorio', 'duracion_cita_defecto_min', 'biografia'] as $campo) {
                        if (array_key_exists($campo, $valores)) {
                            $medUpdates[$campo] = $valores[$campo];
                        }
                    }
                    if (! empty($medUpdates)) {
                        $medico->update($medUpdates);
                    }
                }
            }

            $solicitud->update([
                'estado' => 'aprobada',
                'respondido_en' => $ahora,
            ]);

            $this->registrarAuditoria(
                $solicitud,
                $user->id,
                $esSoloPermiso ? 'permiso_edicion_aprobado' : 'solicitud_aprobada',
                $request->ip()
            );

            Notificacion::create([
                'user_id' => $solicitud->admin_solicitante_id,
                'titulo' => 'Permiso de edición autorizado',
                'mensaje' => $esSoloPermiso
                    ? "{$user->name} aceptó tu solicitud (#{$solicitud->id}). Ya puedes editar sus datos personales."
                    : "{$user->name} aceptó la solicitud #{$solicitud->id} y los cambios fueron aplicados.",
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => $esSoloPermiso
                ? 'Has autorizado al administrador para editar tus datos personales.'
                : 'Has autorizado la actualización de tus datos personales.',
            'solicitud' => $solicitud->fresh()->toFrontendArray(),
            'user' => $user->fresh()->toFrontendArray(),
        ]);
    }

    /**
     * Rechaza una solicitud pendiente sin modificar los datos personales.
     */
    public function rechazar(Request $request, SolicitudCambioPerfil $solicitud): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        if ($solicitud->user_afectado_id !== $user->id) {
            return response()->json([
                'success' => false,
                'error' => 'No tienes permiso para responder a esta solicitud.',
            ], 403);
        }

        if ($solicitud->estado !== 'pendiente') {
            return response()->json([
                'success' => false,
                'error' => "Esta solicitud ya fue {$solicitud->estado}.",
            ], 400);
        }

        $data = $request->validate([
            'motivo_rechazo' => ['nullable', 'string', 'max:255'],
        ]);

        $ahora = Carbon::now('America/Bogota');

        DB::transaction(function () use ($solicitud, $user, $data, $ahora, $request) {
            $solicitud->update([
                'estado' => 'rechazada',
                'respondido_en' => $ahora,
                'motivo_rechazo' => $data['motivo_rechazo'] ?? 'Rechazado por el titular de los datos.',
            ]);

            $this->registrarAuditoria($solicitud, $user->id, 'solicitud_rechazada', $request->ip());

            Notificacion::create([
                'user_id' => $solicitud->admin_solicitante_id,
                'titulo' => 'Cambio de datos rechazado',
                'mensaje' => "{$user->name} rechazó la solicitud #{$solicitud->id}. No se aplicaron modificaciones.",
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Solicitud rechazada. Tus datos personales no fueron modificados.',
            'solicitud' => $solicitud->fresh()->toFrontendArray(),
        ]);
    }

    private function expirarVencidas(int $userId, ?string $ip): void
    {
        $ahora = Carbon::now('America/Bogota');
        $vencidas = SolicitudCambioPerfil::where('user_afectado_id', $userId)
            ->where('estado', 'pendiente')
            ->where('expira_en', '<=', $ahora)
            ->get();

        foreach ($vencidas as $sol) {
            $sol->update([
                'estado' => 'expirada',
                'respondido_en' => $ahora,
            ]);
            $this->registrarAuditoria($sol, $sol->user_afectado_id, 'solicitud_expirada', $ip);
        }
    }

    private function registrarAuditoria(SolicitudCambioPerfil $solicitud, int $actorId, string $accion, ?string $ip): void
    {
        $ahora = Carbon::now('America/Bogota');
        foreach ($solicitud->cambios_propuestos ?? [] as $item) {
            $campo = $item['campo'] ?? 'desconocido';
            $anterior = $item['anterior'] ?? null;
            $nuevo = $item['propuesto'] ?? null;

            if ($campo === 'numero_documento') {
                $anterior = DocumentMasker::mask($anterior !== null ? (string) $anterior : null);
                $nuevo = DocumentMasker::mask($nuevo !== null ? (string) $nuevo : null);
            } elseif ($campo === 'correo') {
                $anterior = DocumentMasker::maskEmail($anterior !== null ? (string) $anterior : null);
                $nuevo = DocumentMasker::maskEmail($nuevo !== null ? (string) $nuevo : null);
            }

            AuditoriaDatoPersonal::create([
                'user_afectado_id' => $solicitud->user_afectado_id,
                'actor_id' => $actorId,
                'accion' => $accion,
                'campo' => $campo,
                'valor_anterior' => $anterior !== null ? (string) $anterior : null,
                'valor_nuevo' => $nuevo !== null ? (string) $nuevo : null,
                'solicitud_id' => $solicitud->id,
                'ip_address' => $ip,
                'created_at' => $ahora,
            ]);
        }
    }
}
