<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditoriaDatoPersonal;
use App\Support\DocumentMasker;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function uploadAvatar(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        $request->validate([
            'avatar' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ], [
            'avatar.required' => 'Debes seleccionar una imagen para tu foto de perfil.',
            'avatar.image' => 'El archivo seleccionado debe ser una imagen válida.',
            'avatar.mimes' => 'Formatos permitidos: JPG, JPEG, PNG o WEBP.',
            'avatar.max' => 'La imagen no puede superar los 2 MB de tamaño.',
        ]);

        $oldPath = $user->avatar_path;
        $newPath = $request->file('avatar')->store('avatars', 'public');

        $user->update(['avatar_path' => $newPath]);

        if ($oldPath && $oldPath !== $newPath && Storage::disk('public')->exists($oldPath)) {
            Storage::disk('public')->delete($oldPath);
        }

        return response()->json([
            'success' => true,
            'message' => 'Foto de perfil actualizada correctamente.',
            'user' => $user->fresh()->toFrontendArray(),
        ]);
    }

    public function deleteAvatar(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        if ($user->avatar_path && Storage::disk('public')->exists($user->avatar_path)) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        $user->update(['avatar_path' => null]);

        return response()->json([
            'success' => true,
            'message' => 'Se restauró la imagen de respaldo.',
            'user' => $user->fresh()->toFrontendArray(),
        ]);
    }

    /**
     * Autoedición de datos personales del paciente con validación y auditoría.
     */
    public function updatePersonalData(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        if ($user->rol !== 'paciente' || ! $user->paciente) {
            return response()->json([
                'success' => false,
                'error' => 'Esta sección de autoedición está disponible únicamente para pacientes.',
            ], 403);
        }

        $paciente = $user->paciente;
        $rawDoc = $request->input('numero_documento');
        $quiereCambiarDoc = $rawDoc !== null
            && trim((string) $rawDoc) !== ''
            && ! DocumentMasker::isMasked((string) $rawDoc);

        $rules = [
            'nombre' => ['required', 'string', 'min:2', 'max:100'],
            'apellido' => ['required', 'string', 'min:2', 'max:100'],
            'tipo_documento' => ['required', 'string', 'in:CC,TI,CE,PA'],
            'telefono' => ['required', 'string', 'regex:/^\d{7,15}$/'],
            'fecha_nacimiento' => ['required', 'date', 'before:today'],
            'correo' => ['required', 'email', 'max:150', "unique:users,email,{$user->id}"],
        ];

        if ($quiereCambiarDoc) {
            $rules['numero_documento'] = ['required', 'string', 'regex:/^\d{5,15}$/', "unique:pacientes,numero_documento,{$paciente->id}"];
        }

        $data = $request->validate($rules, [
            'telefono.regex' => 'El teléfono debe contener entre 7 y 15 dígitos numéricos.',
            'numero_documento.regex' => 'El número de documento debe contener entre 5 y 15 dígitos numéricos.',
            'numero_documento.unique' => 'Este número de documento ya está registrado en el sistema.',
            'correo.unique' => 'Este correo electrónico ya pertenece a otra cuenta.',
            'fecha_nacimiento.before' => 'La fecha de nacimiento debe ser anterior a hoy.',
        ]);

        $edad = Carbon::parse($data['fecha_nacimiento'])->age;
        if ($edad < 18 && $data['tipo_documento'] === 'CC') {
            return response()->json([
                'success' => false,
                'error' => "Los menores de 18 años ({$edad} años) no pueden registrarse con Cédula de Ciudadanía (CC). Deben tener Tarjeta de Identidad (TI).",
                'errors' => [
                    'tipo_documento' => ['Los menores de 18 años deben tener Tarjeta de Identidad (TI).'],
                ],
            ], 422);
        }

        $cambios = [];
        $track = function (string $campo, mixed $anterior, mixed $nuevo) use (&$cambios) {
            if ((string) $anterior !== (string) $nuevo) {
                $cambios[] = [
                    'campo' => $campo,
                    'anterior' => $campo === 'numero_documento' ? DocumentMasker::mask((string) $anterior) : (string) $anterior,
                    'nuevo' => $campo === 'numero_documento' ? DocumentMasker::mask((string) $nuevo) : (string) $nuevo,
                ];
            }
        };

        $nuevoCorreo = mb_strtolower(trim($data['correo']));
        $nuevoNombre = trim($data['nombre']);
        $nuevoApellido = trim($data['apellido']);
        $nuevoTipoDoc = $data['tipo_documento'];
        $nuevoNumDoc = $quiereCambiarDoc ? trim((string) $data['numero_documento']) : $paciente->numero_documento;
        $nuevoTelefono = trim($data['telefono']);
        $nuevaFechaNac = Carbon::parse($data['fecha_nacimiento'])->format('Y-m-d');

        $track('nombre', $user->nombre, $nuevoNombre);
        $track('apellido', $user->apellido, $nuevoApellido);
        $track('correo', $user->email, $nuevoCorreo);
        $track('tipo_documento', $paciente->tipo_documento, $nuevoTipoDoc);
        $track('numero_documento', $paciente->numero_documento, $nuevoNumDoc);
        $track('telefono', $paciente->telefono, $nuevoTelefono);
        $track('fecha_nacimiento', $paciente->fecha_nacimiento?->format('Y-m-d'), $nuevaFechaNac);

        if (empty($cambios)) {
            return response()->json([
                'success' => true,
                'message' => 'No se detectaron cambios en tus datos personales.',
                'user' => $user->fresh()->toFrontendArray(),
            ]);
        }

        DB::transaction(function () use (
            $user,
            $paciente,
            $nuevoNombre,
            $nuevoApellido,
            $nuevoCorreo,
            $nuevoTipoDoc,
            $nuevoNumDoc,
            $nuevoTelefono,
            $nuevaFechaNac,
            $cambios,
            $request
        ) {
            $user->update([
                'nombre' => $nuevoNombre,
                'apellido' => $nuevoApellido,
                'name' => trim($nuevoNombre . ' ' . $nuevoApellido),
                'email' => $nuevoCorreo,
            ]);

            $paciente->update([
                'tipo_documento' => $nuevoTipoDoc,
                'numero_documento' => $nuevoNumDoc,
                'telefono' => $nuevoTelefono,
                'fecha_nacimiento' => $nuevaFechaNac,
            ]);

            foreach ($cambios as $c) {
                AuditoriaDatoPersonal::create([
                    'user_afectado_id' => $user->id,
                    'actor_id' => $user->id,
                    'accion' => 'autoedicion_paciente',
                    'campo' => $c['campo'],
                    'valor_anterior' => $c['anterior'],
                    'valor_nuevo' => $c['nuevo'],
                    'ip_address' => $request->ip(),
                    'created_at' => Carbon::now('America/Bogota'),
                ]);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Tus datos personales fueron actualizados correctamente.',
            'user' => $user->fresh()->toFrontendArray(),
        ]);
    }

    /**
     * Historial de auditoría de datos personales del usuario autenticado.
     */
    public function auditoria(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        $items = AuditoriaDatoPersonal::with('actor')
            ->where('user_afectado_id', $user->id)
            ->orderByDesc('id')
            ->limit(25)
            ->get()
            ->map(fn (AuditoriaDatoPersonal $a) => [
                'id' => $a->id,
                'accion' => $a->accion,
                'campo' => $a->campo,
                'valor_anterior' => $a->valor_anterior,
                'valor_nuevo' => $a->valor_nuevo,
                'actor' => $a->actor?->name ?? 'Sistema',
                'fecha' => $a->created_at?->toIso8601String(),
            ]);

        return response()->json(['success' => true, 'data' => $items]);
    }
}
