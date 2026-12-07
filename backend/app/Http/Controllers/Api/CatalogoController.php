<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditoriaDatoPersonal;
use App\Models\Especialidad;
use App\Models\HorarioAtencion;
use App\Models\Medico;
use App\Models\Notificacion;
use App\Models\Paciente;
use App\Models\SolicitudCambioPerfil;
use App\Models\User;
use App\Support\DocumentMasker;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CatalogoController extends Controller
{
    public function especialidades(Request $request): JsonResponse
    {
        $query = Especialidad::query()->orderBy('id');

        if (! $request->boolean('todas', false)) {
            $query->where('activa', true);
        }

        $especialidades = $query->get()->map(fn (Especialidad $e) => [
            'id' => $e->id,
            'nombre' => $e->nombre,
            'descripcion' => $e->descripcion,
            'icono' => $e->icono,
            'tiempo_promedio_min' => $e->tiempo_promedio_min,
            'tiempoPromedio' => "{$e->tiempo_promedio_min} min",
            'activa' => $e->activa,
        ]);

        return response()->json(['success' => true, 'data' => $especialidades]);
    }

    public function storeEspecialidad(Request $request): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $data = $request->validate([
            'nombre' => ['required', 'string', 'min:3', 'max:100', 'unique:especialidades,nombre'],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'tiempo_promedio_min' => ['nullable', 'integer', 'in:15,20,30,45,60'],
            'icono' => ['nullable', 'string', 'max:50'],
        ]);

        $esp = Especialidad::create([
            'nombre' => trim($data['nombre']),
            'descripcion' => $data['descripcion'] ?? 'Atención médica especializada.',
            'tiempo_promedio_min' => (int) ($data['tiempo_promedio_min'] ?? 30),
            'icono' => $data['icono'] ?? 'Stethoscope',
            'activa' => true,
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $esp->id,
                'nombre' => $esp->nombre,
                'descripcion' => $esp->descripcion,
                'icono' => $esp->icono,
                'tiempo_promedio_min' => $esp->tiempo_promedio_min,
                'tiempoPromedio' => "{$esp->tiempo_promedio_min} min",
                'activa' => $esp->activa,
            ],
        ], 201);
    }

    public function updateEspecialidad(Request $request, Especialidad $especialidad): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $data = $request->validate([
            'nombre' => ['required', 'string', 'min:3', 'max:100', "unique:especialidades,nombre,{$especialidad->id}"],
            'descripcion' => ['nullable', 'string', 'max:500'],
            'tiempo_promedio_min' => ['nullable', 'integer', 'in:15,20,30,45,60'],
        ]);

        $especialidad->update([
            'nombre' => trim($data['nombre']),
            'descripcion' => $data['descripcion'] ?? $especialidad->descripcion,
            'tiempo_promedio_min' => (int) ($data['tiempo_promedio_min'] ?? $especialidad->tiempo_promedio_min),
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $especialidad->id,
                'nombre' => $especialidad->nombre,
                'descripcion' => $especialidad->descripcion,
                'icono' => $especialidad->icono,
                'tiempo_promedio_min' => $especialidad->tiempo_promedio_min,
                'tiempoPromedio' => "{$especialidad->tiempo_promedio_min} min",
                'activa' => $especialidad->activa,
            ],
        ]);
    }

    public function toggleEspecialidad(Request $request, Especialidad $especialidad): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $especialidad->update(['activa' => ! $especialidad->activa]);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $especialidad->id,
                'nombre' => $especialidad->nombre,
                'descripcion' => $especialidad->descripcion,
                'icono' => $especialidad->icono,
                'tiempo_promedio_min' => $especialidad->tiempo_promedio_min,
                'tiempoPromedio' => "{$especialidad->tiempo_promedio_min} min",
                'activa' => $especialidad->activa,
            ],
        ]);
    }

    public function medicos(Request $request): JsonResponse
    {
        $query = Medico::with(['user', 'especialidad', 'horarios'])->orderBy('id');

        if ($request->boolean('solo_activos', false)) {
            $query->where('activo', true);
        }

        $userAuth = $request->user();
        $esAdmin = $userAuth && $userAuth->isAdmin();

        $medicos = $query->get()->map(function (Medico $m) use ($esAdmin, $userAuth) {
            $arr = $m->toFrontendArray();
            if ($esAdmin) {
                $arr['permiso_edicion_estado'] = $this->obtenerEstadoPermiso($userAuth->id, 'medico', $m->id);
            }

            return $arr;
        });

        return response()->json(['success' => true, 'data' => $medicos]);
    }

    public function storeMedico(Request $request): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $data = $request->validate([
            'nombre' => ['required', 'string', 'min:4', 'max:150'],
            'correo' => ['required', 'email', 'max:150', 'unique:users,email'],
            'tarjeta_profesional' => ['required', 'string', 'min:4', 'max:50', 'unique:medicos,tarjeta_profesional'],
            'especialidad_id' => ['required', 'integer', 'exists:especialidades,id'],
            'consultorio' => ['required', 'string', 'min:3', 'max:150'],
            'duracion_cita_defecto_min' => ['nullable', 'integer', 'in:15,20,30,45,60'],
            'biografia' => ['nullable', 'string', 'max:1000'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $medico = DB::transaction(function () use ($data) {
            $nombreLimpio = trim($data['nombre']);
            $sinTitulo = trim(preg_replace('/^(Dr\.|Dra\.)\s*/i', '', $nombreLimpio));
            $partes = preg_split('/\s+/', $sinTitulo);
            $iniciales = count($partes) >= 2
                ? mb_strtoupper(mb_substr($partes[0], 0, 1) . mb_substr($partes[1], 0, 1))
                : mb_strtoupper(mb_substr($sinTitulo, 0, 2));

            $user = User::create([
                'rol' => 'medico',
                'nombre' => $nombreLimpio,
                'apellido' => '',
                'name' => $nombreLimpio,
                'email' => mb_strtolower(trim($data['correo'])),
                'password' => $data['password'] ?? 'Medico2026*',
                'activo' => true,
            ]);

            $medico = Medico::create([
                'user_id' => $user->id,
                'especialidad_id' => (int) $data['especialidad_id'],
                'tarjeta_profesional' => mb_strtoupper(trim($data['tarjeta_profesional'])),
                'consultorio' => trim($data['consultorio']),
                'biografia' => $data['biografia'] ?? 'Profesional adscrito al Centro Médico MediTurno.',
                'duracion_cita_defecto_min' => (int) ($data['duracion_cita_defecto_min'] ?? 30),
                'calificacion' => 5.0,
                'iniciales' => $iniciales ?: 'MD',
                'color_avatar' => 'bg-sky-100 text-sky-700',
                'activo' => true,
            ]);

            foreach ([1, 2, 3, 4, 5] as $dia) {
                HorarioAtencion::create([
                    'medico_id' => $medico->id,
                    'dia_semana' => $dia,
                    'hora_inicio' => '08:00:00',
                    'hora_fin' => '12:00:00',
                    'activo' => true,
                ]);
                HorarioAtencion::create([
                    'medico_id' => $medico->id,
                    'dia_semana' => $dia,
                    'hora_inicio' => '14:00:00',
                    'hora_fin' => '16:00:00',
                    'activo' => true,
                ]);
            }

            Notificacion::create([
                'user_id' => $user->id,
                'titulo' => 'Bienvenido a MediTurno',
                'mensaje' => 'Tu agenda médica quedó habilitada con horario estándar Lunes a Viernes.',
                'leida' => false,
            ]);

            return $medico;
        });

        return response()->json([
            'success' => true,
            'data' => $medico->toFrontendArray(),
        ], 201);
    }

    public function updateMedico(Request $request, Medico $medico): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $permiso = $this->obtenerPermisoAprobado($userAuth->id, 'medico', $medico->id);
        if (! $permiso) {
            return response()->json([
                'success' => false,
                'requiere_permiso' => true,
                'permiso_edicion_estado' => $this->obtenerEstadoPermiso($userAuth->id, 'medico', $medico->id),
                'error' => 'Debes solicitar y obtener autorización previa del profesional antes de editar sus datos.',
            ], 403);
        }

        $rawCorreo = $request->input('correo');
        $quiereCambiarCorreo = $rawCorreo !== null
            && trim((string) $rawCorreo) !== ''
            && ! DocumentMasker::isMasked((string) $rawCorreo);

        $rules = [
            'nombre' => ['required', 'string', 'min:4', 'max:150'],
            'tarjeta_profesional' => ['required', 'string', 'min:4', 'max:50', "unique:medicos,tarjeta_profesional,{$medico->id}"],
            'especialidad_id' => ['required', 'integer', 'exists:especialidades,id'],
            'consultorio' => ['required', 'string', 'min:3', 'max:150'],
            'duracion_cita_defecto_min' => ['nullable', 'integer', 'in:15,20,30,45,60'],
            'biografia' => ['nullable', 'string', 'max:1000'],
        ];
        if ($quiereCambiarCorreo) {
            $rules['correo'] = ['required', 'email', 'max:150', "unique:users,email,{$medico->user_id}"];
        }

        $data = $request->validate($rules);

        $medico->load('user');
        $nombreActual = trim(($medico->user?->nombre ?? '') . ' ' . ($medico->user?->apellido ?? '')) ?: ($medico->user?->name ?? '');
        $correoActual = (string) ($medico->user?->email ?? '');
        $correoPropuesto = $quiereCambiarCorreo ? mb_strtolower(trim((string) $data['correo'])) : $correoActual;
        $nombreNuevo = trim($data['nombre']);
        $tpNueva = mb_strtoupper(trim($data['tarjeta_profesional']));
        $consultorioNuevo = trim($data['consultorio']);
        $duracionNueva = (int) ($data['duracion_cita_defecto_min'] ?? $medico->duracion_cita_defecto_min ?? 30);
        $bioNueva = (string) ($data['biografia'] ?? $medico->biografia ?? '');

        $propuestos = [
            ['campo' => 'nombre', 'etiqueta' => 'Nombre completo', 'anterior' => $nombreActual, 'propuesto' => $nombreNuevo],
            ['campo' => 'correo', 'etiqueta' => 'Correo electrónico', 'anterior' => $correoActual, 'propuesto' => $correoPropuesto],
            ['campo' => 'especialidad_id', 'etiqueta' => 'Especialidad', 'anterior' => (int) $medico->especialidad_id, 'propuesto' => (int) $data['especialidad_id']],
            ['campo' => 'tarjeta_profesional', 'etiqueta' => 'Tarjeta profesional', 'anterior' => (string) $medico->tarjeta_profesional, 'propuesto' => $tpNueva],
            ['campo' => 'consultorio', 'etiqueta' => 'Consultorio', 'anterior' => (string) $medico->consultorio, 'propuesto' => $consultorioNuevo],
            ['campo' => 'duracion_cita_defecto_min', 'etiqueta' => 'Duración de cita (min)', 'anterior' => (int) ($medico->duracion_cita_defecto_min ?? 30), 'propuesto' => $duracionNueva],
            ['campo' => 'biografia', 'etiqueta' => 'Biografía', 'anterior' => (string) ($medico->biografia ?? ''), 'propuesto' => $bioNueva],
        ];

        $cambios = array_values(array_filter($propuestos, fn (array $item) => (string) $item['anterior'] !== (string) $item['propuesto']));

        if (empty($cambios)) {
            return response()->json([
                'success' => true,
                'sin_cambios' => true,
                'message' => 'No se detectaron modificaciones respecto a los datos actuales.',
                'data' => array_merge($medico->fresh()->toFrontendArray(), [
                    'permiso_edicion_estado' => 'aprobada',
                ]),
            ]);
        }

        $ahora = Carbon::now('America/Bogota');

        DB::transaction(function () use (
            $medico,
            $nombreNuevo,
            $correoPropuesto,
            $data,
            $tpNueva,
            $consultorioNuevo,
            $duracionNueva,
            $bioNueva,
            $permiso,
            $cambios,
            $userAuth,
            $ahora,
            $request
        ) {
            $sinTitulo = trim(preg_replace('/^(Dr\.|Dra\.)\s*/i', '', $nombreNuevo));
            $partes = preg_split('/\s+/', $sinTitulo);
            $iniciales = count($partes) >= 2
                ? mb_strtoupper(mb_substr($partes[0], 0, 1) . mb_substr($partes[1], 0, 1))
                : mb_strtoupper(mb_substr($sinTitulo, 0, 2));

            $medico->user?->update([
                'nombre' => $nombreNuevo,
                'apellido' => '',
                'name' => $nombreNuevo,
                'email' => $correoPropuesto,
            ]);

            $medico->update([
                'especialidad_id' => (int) $data['especialidad_id'],
                'tarjeta_profesional' => $tpNueva,
                'consultorio' => $consultorioNuevo,
                'biografia' => $bioNueva,
                'duracion_cita_defecto_min' => $duracionNueva,
                'iniciales' => $iniciales ?: $medico->iniciales,
            ]);

            $permiso->update([
                'estado' => 'utilizada',
                'respondido_en' => $ahora,
            ]);

            $this->registrarAuditoriaEdicionAutorizada(
                userAfectadoId: $medico->user_id,
                adminId: $userAuth->id,
                solicitudId: $permiso->id,
                cambios: $cambios,
                adminNombre: $userAuth->name,
                ip: $request->ip(),
                ahora: $ahora
            );
        });

        return response()->json([
            'success' => true,
            'message' => 'Datos del profesional actualizados con autorización.',
            'data' => array_merge($medico->fresh()->toFrontendArray(), [
                'permiso_edicion_estado' => 'utilizada',
            ]),
        ]);
    }

    public function toggleMedico(Request $request, Medico $medico): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $nuevoEstado = ! $medico->activo;
        $medico->update(['activo' => $nuevoEstado]);
        $medico->user?->update(['activo' => $nuevoEstado]);

        return response()->json([
            'success' => true,
            'data' => $medico->fresh()->toFrontendArray(),
        ]);
    }

    public function pacientes(Request $request): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $pacientes = Paciente::with('user')
            ->withCount('citas')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Paciente $p) => [
                'id' => $p->id,
                'nombre' => trim(($p->user?->nombre ?? '') . ' ' . ($p->user?->apellido ?? '')),
                'nombres' => $p->user?->nombre ?? '',
                'apellidos' => $p->user?->apellido ?? '',
                'correo' => DocumentMasker::maskEmail($p->user?->email),
                'tipo_documento' => $p->tipo_documento,
                'numero_documento' => DocumentMasker::mask($p->numero_documento),
                'telefono' => $p->telefono,
                'fecha_nacimiento' => $p->fecha_nacimiento?->format('Y-m-d'),
                'citas_count' => $p->citas_count,
                'permiso_edicion_estado' => $this->obtenerEstadoPermiso($userAuth->id, 'paciente', $p->id),
            ]);

        return response()->json(['success' => true, 'data' => $pacientes]);
    }

    public function storePaciente(Request $request): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $data = $request->validate([
            'nombre' => ['required', 'string', 'min:2', 'max:100'],
            'apellido' => ['required', 'string', 'min:2', 'max:100'],
            'tipo_documento' => ['required', 'string', 'in:CC,TI,CE,PA'],
            'numero_documento' => ['required', 'string', 'regex:/^\d{5,15}$/', 'unique:pacientes,numero_documento'],
            'telefono' => ['required', 'string', 'regex:/^\d{7,15}$/'],
            'fecha_nacimiento' => ['required', 'date', 'before:today'],
            'correo' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $edad = \Carbon\Carbon::parse($data['fecha_nacimiento'])->age;
        if ($edad < 18 && $data['tipo_documento'] === 'CC') {
            return response()->json([
                'success' => false,
                'error' => "Los menores de 18 años ({$edad} años) no pueden registrarse con Cédula de Ciudadanía (CC). Según la legislación colombiana, deben registrarse con Tarjeta de Identidad (TI).",
                'errors' => [
                    'tipo_documento' => ['Los menores de 18 años deben registrarse con Tarjeta de Identidad (TI).'],
                ],
                'detalles' => [
                    'tipo_documento' => ['Los menores de 18 años deben registrarse con Tarjeta de Identidad (TI).'],
                ],
            ], 422);
        }

        $paciente = DB::transaction(function () use ($data) {
            $user = User::create([
                'rol' => 'paciente',
                'nombre' => trim($data['nombre']),
                'apellido' => trim($data['apellido']),
                'name' => trim($data['nombre']) . ' ' . trim($data['apellido']),
                'email' => mb_strtolower(trim($data['correo'])),
                'password' => $data['password'] ?? 'Paciente2026*',
                'activo' => true,
            ]);

            return Paciente::create([
                'user_id' => $user->id,
                'tipo_documento' => $data['tipo_documento'],
                'numero_documento' => trim($data['numero_documento']),
                'telefono' => trim($data['telefono']),
                'fecha_nacimiento' => $data['fecha_nacimiento'],
            ]);
        });

        $paciente->load('user');

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $paciente->id,
                'nombre' => trim($paciente->user->nombre . ' ' . $paciente->user->apellido),
                'correo' => DocumentMasker::maskEmail($paciente->user->email),
                'tipo_documento' => $paciente->tipo_documento,
                'numero_documento' => DocumentMasker::mask($paciente->numero_documento),
                'telefono' => $paciente->telefono,
                'fecha_nacimiento' => $paciente->fecha_nacimiento?->format('Y-m-d'),
                'citas_count' => 0,
            ],
        ], 201);
    }

    public function updatePaciente(Request $request, Paciente $paciente): JsonResponse
    {
        $userAuth = $request->user();
        if (! $userAuth || ! $userAuth->isAdmin()) {
            return response()->json(['success' => false, 'error' => 'Permisos insuficientes.'], 403);
        }

        $permiso = $this->obtenerPermisoAprobado($userAuth->id, 'paciente', $paciente->id);
        if (! $permiso) {
            return response()->json([
                'success' => false,
                'requiere_permiso' => true,
                'permiso_edicion_estado' => $this->obtenerEstadoPermiso($userAuth->id, 'paciente', $paciente->id),
                'error' => 'Debes solicitar y obtener autorización previa del paciente antes de editar sus datos.',
            ], 403);
        }

        $rawDoc = $request->input('numero_documento');
        $quiereCambiarDoc = $rawDoc !== null
            && trim((string) $rawDoc) !== ''
            && ! DocumentMasker::isMasked((string) $rawDoc);

        $rawCorreo = $request->input('correo');
        $quiereCambiarCorreo = $rawCorreo !== null
            && trim((string) $rawCorreo) !== ''
            && ! DocumentMasker::isMasked((string) $rawCorreo);

        $rules = [
            'nombre' => ['required', 'string', 'min:2', 'max:100'],
            'apellido' => ['required', 'string', 'min:2', 'max:100'],
            'tipo_documento' => ['required', 'string', 'in:CC,TI,CE,PA'],
            'telefono' => ['required', 'string', 'regex:/^\d{7,15}$/'],
            'fecha_nacimiento' => ['required', 'date', 'before:today'],
            'password' => ['nullable', 'string', 'min:8'],
        ];
        if ($quiereCambiarDoc) {
            $rules['numero_documento'] = ['required', 'string', 'regex:/^\d{5,15}$/', "unique:pacientes,numero_documento,{$paciente->id}"];
        }
        if ($quiereCambiarCorreo) {
            $rules['correo'] = ['required', 'email', 'max:150', "unique:users,email,{$paciente->user_id}"];
        }

        $data = $request->validate($rules);

        $edad = Carbon::parse($data['fecha_nacimiento'])->age;
        if ($edad < 18 && $data['tipo_documento'] === 'CC') {
            return response()->json([
                'success' => false,
                'error' => "Los menores de 18 años ({$edad} años) no pueden registrarse con Cédula de Ciudadanía (CC). Deben tener Tarjeta de Identidad (TI).",
                'errors' => [
                    'tipo_documento' => ['Los menores de 18 años deben registrarse con Tarjeta de Identidad (TI).'],
                ],
                'detalles' => [
                    'tipo_documento' => ['Los menores de 18 años deben registrarse con Tarjeta de Identidad (TI).'],
                ],
            ], 422);
        }

        $paciente->load('user')->loadCount('citas');
        $fechaActual = $paciente->fecha_nacimiento?->format('Y-m-d') ?? '';
        $fechaNueva = Carbon::parse($data['fecha_nacimiento'])->format('Y-m-d');
        $docPropuesto = $quiereCambiarDoc ? trim((string) $data['numero_documento']) : $paciente->numero_documento;
        $correoActual = (string) ($paciente->user?->email ?? '');
        $correoPropuesto = $quiereCambiarCorreo ? mb_strtolower(trim((string) $data['correo'])) : $correoActual;
        $nombreNuevo = trim($data['nombre']);
        $apellidoNuevo = trim($data['apellido']);
        $telNuevo = trim($data['telefono']);

        $propuestos = [
            ['campo' => 'nombre', 'etiqueta' => 'Nombre', 'anterior' => (string) ($paciente->user?->nombre ?? ''), 'propuesto' => $nombreNuevo],
            ['campo' => 'apellido', 'etiqueta' => 'Apellido', 'anterior' => (string) ($paciente->user?->apellido ?? ''), 'propuesto' => $apellidoNuevo],
            ['campo' => 'correo', 'etiqueta' => 'Correo electrónico', 'anterior' => $correoActual, 'propuesto' => $correoPropuesto],
            ['campo' => 'tipo_documento', 'etiqueta' => 'Tipo de documento', 'anterior' => (string) $paciente->tipo_documento, 'propuesto' => $data['tipo_documento']],
            ['campo' => 'numero_documento', 'etiqueta' => 'Número de documento', 'anterior' => (string) $paciente->numero_documento, 'propuesto' => $docPropuesto],
            ['campo' => 'telefono', 'etiqueta' => 'Teléfono', 'anterior' => (string) $paciente->telefono, 'propuesto' => $telNuevo],
            ['campo' => 'fecha_nacimiento', 'etiqueta' => 'Fecha de nacimiento', 'anterior' => $fechaActual, 'propuesto' => $fechaNueva],
        ];

        $cambios = array_values(array_filter($propuestos, fn (array $item) => (string) $item['anterior'] !== (string) $item['propuesto']));

        if (empty($cambios) && empty($data['password'])) {
            return response()->json([
                'success' => true,
                'sin_cambios' => true,
                'message' => 'No se detectaron modificaciones respecto a los datos actuales.',
                'data' => [
                    'id' => $paciente->id,
                    'nombre' => trim(($paciente->user?->nombre ?? '') . ' ' . ($paciente->user?->apellido ?? '')),
                    'nombres' => $paciente->user?->nombre ?? '',
                    'apellidos' => $paciente->user?->apellido ?? '',
                    'correo' => DocumentMasker::maskEmail($paciente->user?->email),
                    'tipo_documento' => $paciente->tipo_documento,
                    'numero_documento' => DocumentMasker::mask($paciente->numero_documento),
                    'telefono' => $paciente->telefono,
                    'fecha_nacimiento' => $fechaActual,
                    'citas_count' => $paciente->citas_count,
                    'permiso_edicion_estado' => 'aprobada',
                ],
            ]);
        }

        $ahora = Carbon::now('America/Bogota');

        DB::transaction(function () use (
            $paciente,
            $nombreNuevo,
            $apellidoNuevo,
            $correoPropuesto,
            $data,
            $docPropuesto,
            $telNuevo,
            $fechaNueva,
            $permiso,
            $cambios,
            $userAuth,
            $ahora,
            $request
        ) {
            $userUpdate = [
                'nombre' => $nombreNuevo,
                'apellido' => $apellidoNuevo,
                'name' => trim($nombreNuevo . ' ' . $apellidoNuevo),
                'email' => $correoPropuesto,
            ];
            if (! empty($data['password'])) {
                $userUpdate['password'] = $data['password'];
            }

            $paciente->user?->update($userUpdate);

            $paciente->update([
                'tipo_documento' => $data['tipo_documento'],
                'numero_documento' => $docPropuesto,
                'telefono' => $telNuevo,
                'fecha_nacimiento' => $fechaNueva,
            ]);

            $permiso->update([
                'estado' => 'utilizada',
                'respondido_en' => $ahora,
            ]);

            $this->registrarAuditoriaEdicionAutorizada(
                userAfectadoId: $paciente->user_id,
                adminId: $userAuth->id,
                solicitudId: $permiso->id,
                cambios: $cambios,
                adminNombre: $userAuth->name,
                ip: $request->ip(),
                ahora: $ahora
            );
        });

        $paciente->load('user')->loadCount('citas');

        return response()->json([
            'success' => true,
            'message' => 'Datos del paciente actualizados con autorización.',
            'data' => [
                'id' => $paciente->id,
                'nombre' => trim(($paciente->user?->nombre ?? '') . ' ' . ($paciente->user?->apellido ?? '')),
                'nombres' => $paciente->user?->nombre ?? '',
                'apellidos' => $paciente->user?->apellido ?? '',
                'correo' => DocumentMasker::maskEmail($paciente->user?->email),
                'tipo_documento' => $paciente->tipo_documento,
                'numero_documento' => DocumentMasker::mask($paciente->numero_documento),
                'telefono' => $paciente->telefono,
                'fecha_nacimiento' => $paciente->fecha_nacimiento?->format('Y-m-d'),
                'citas_count' => $paciente->citas_count,
                'permiso_edicion_estado' => 'utilizada',
            ],
        ]);
    }

    private function obtenerPermisoAprobado(int $adminId, string $entidadTipo, int $entidadId): ?SolicitudCambioPerfil
    {
        return SolicitudCambioPerfil::where('admin_solicitante_id', $adminId)
            ->where('entidad_tipo', $entidadTipo)
            ->where('entidad_id', $entidadId)
            ->where('estado', 'aprobada')
            ->orderByDesc('id')
            ->first();
    }

    private function obtenerEstadoPermiso(int $adminId, string $entidadTipo, int $entidadId): string
    {
        $ahora = Carbon::now('America/Bogota');
        $ultima = SolicitudCambioPerfil::where('admin_solicitante_id', $adminId)
            ->where('entidad_tipo', $entidadTipo)
            ->where('entidad_id', $entidadId)
            ->orderByDesc('id')
            ->first();

        if (! $ultima) {
            return 'ninguno';
        }

        if ($ultima->estado === 'pendiente' && $ultima->expira_en && $ultima->expira_en->isPast()) {
            $ultima->update(['estado' => 'expirada', 'respondido_en' => $ahora]);
            return 'expirada';
        }

        return $ultima->estado;
    }

    private function registrarAuditoriaEdicionAutorizada(
        int $userAfectadoId,
        int $adminId,
        int $solicitudId,
        array $cambios,
        string $adminNombre,
        ?string $ip,
        Carbon $ahora
    ): void {
        $camposTexto = implode(', ', array_map(fn (array $c) => $c['etiqueta'], $cambios)) ?: 'contraseña';

        Notificacion::create([
            'user_id' => $userAfectadoId,
            'titulo' => 'Tus datos fueron actualizados',
            'mensaje' => "{$adminNombre} actualizó ({$camposTexto}) usando la autorización #{$solicitudId}.",
        ]);

        foreach ($cambios as $c) {
            $anterior = (string) $c['anterior'];
            $propuesto = (string) $c['propuesto'];
            if ($c['campo'] === 'numero_documento') {
                $anterior = DocumentMasker::mask($anterior);
                $propuesto = DocumentMasker::mask($propuesto);
            } elseif ($c['campo'] === 'correo') {
                $anterior = DocumentMasker::maskEmail($anterior);
                $propuesto = DocumentMasker::maskEmail($propuesto);
            }

            AuditoriaDatoPersonal::create([
                'user_afectado_id' => $userAfectadoId,
                'actor_id' => $adminId,
                'accion' => 'edicion_admin_autorizada',
                'campo' => $c['campo'],
                'valor_anterior' => $anterior,
                'valor_nuevo' => $propuesto,
                'solicitud_id' => $solicitudId,
                'ip_address' => $ip,
                'created_at' => $ahora,
            ]);
        }
    }
}
