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

        DB::transaction(function () use ($solicitud, $user, $ahora, $request) {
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

            $solicitud->update([
                'estado' => 'aprobada',
                'respondido_en' => $ahora,
            ]);

            $this->registrarAuditoria($solicitud, $user->id, 'solicitud_aprobada', $request->ip());

            Notificacion::create([
                'user_id' => $solicitud->admin_solicitante_id,
                'titulo' => 'Cambio de datos autorizado',
                'mensaje' => "{$user->name} aceptó la solicitud #{$solicitud->id} y los cambios fueron aplicados.",
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Has autorizado la actualización de tus datos personales.',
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
