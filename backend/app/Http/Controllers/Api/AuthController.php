<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Paciente;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    private const DEMO_EMAILS = [
        'paciente' => 'carlos.mendoza@email.com',
        'profesional' => 'dr.ramirez@mediturno.com',
        'medico' => 'dr.ramirez@mediturno.com',
        'admin' => 'admin@mediturno.com',
        'administrador' => 'admin@mediturno.com',
    ];

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['success' => false, 'error' => 'Autenticación requerida.'], 401);
        }

        return response()->json([
            'success' => true,
            'user' => $user->toFrontendArray(),
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'correo' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6'],
            'perfil' => ['nullable', 'string', 'in:paciente,profesional,medico,administrador,admin'],
        ]);

        $correo = mb_strtolower(trim($data['correo']));
        $throttleKey = 'login:' . $correo . '|' . $request->ip();

        // 1. Protección contra Fuerza Bruta (Rate Limiting)
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return response()->json([
                'success' => false,
                'error' => "Demasiados intentos fallidos. Por seguridad, el acceso ha sido bloqueado temporalmente. Intenta nuevamente en {$seconds} segundos.",
                'retry_after' => $seconds,
            ], 429)->header('Retry-After', (string) $seconds);
        }

        $user = User::where('email', $correo)->first();

        // 2. Validación de credenciales con Hash seguro
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($throttleKey, 60);
            $restantes = RateLimiter::retriesLeft($throttleKey, 5);

            return response()->json([
                'success' => false,
                'error' => 'Credenciales inválidas. Verifica tu correo y contraseña.',
                'intentos_restantes' => $restantes,
            ], 401);
        }

        // 3. Validación de estado de la cuenta
        if (! $user->activo) {
            return response()->json([
                'success' => false,
                'error' => 'Tu cuenta se encuentra desactivada. Contacta al administrador.',
            ], 403);
        }

        // 4. Verificación de Perfil de Acceso Seleccionado (Pacientes, Profesionales, Administrador)
        if (! empty($data['perfil'])) {
            $perfilSolicitado = match ($data['perfil']) {
                'medico' => 'profesional',
                'admin' => 'administrador',
                default => $data['perfil'],
            };

            $esPerfilValido = match ($perfilSolicitado) {
                'paciente' => $user->isPaciente(),
                'profesional' => $user->isProfesional(),
                'administrador' => $user->isAdmin(),
                default => false,
            };

            if (! $esPerfilValido) {
                RateLimiter::hit($throttleKey, 60);

                $nombresPerfiles = [
                    'paciente' => 'Pacientes',
                    'profesional' => 'Profesionales Médicos',
                    'medico' => 'Profesionales Médicos',
                    'administrador' => 'Administrador',
                ];

                $perfilUsuarioTxt = $nombresPerfiles[$user->rol] ?? $user->rol;
                $perfilSolicitadoTxt = $nombresPerfiles[$perfilSolicitado] ?? $perfilSolicitado;

                return response()->json([
                    'success' => false,
                    'error' => "Acceso denegado: tu cuenta pertenece al perfil '{$perfilUsuarioTxt}', el cual no coincide con el perfil seleccionado ('{$perfilSolicitadoTxt}'). Por favor selecciona el perfil correspondiente.",
                ], 403);
            }
        }

        // 5. Autenticación exitosa: limpiar intentos y regenerar sesión contra session fixation
        RateLimiter::clear($throttleKey);
        Auth::logout();
        $request->session()->invalidate();
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'success' => true,
            'user' => $user->toFrontendArray(),
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'min:2', 'max:100'],
            'apellido' => ['required', 'string', 'min:2', 'max:100'],
            'tipo_documento' => ['required', 'string', 'in:CC,TI,CE,PA'],
            'numero_documento' => ['required', 'string', 'regex:/^\d{5,15}$/', 'unique:pacientes,numero_documento'],
            'telefono' => ['required', 'string', 'regex:/^\d{7,15}$/'],
            'fecha_nacimiento' => ['required', 'date', 'before:today'],
            'correo' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $edad = \Carbon\Carbon::parse($data['fecha_nacimiento'])->age;
        if ($edad < 18 && $data['tipo_documento'] === 'CC') {
            return response()->json([
                'success' => false,
                'error' => "Los menores de 18 años ({$edad} años) no pueden registrarse con Cédula de Ciudadanía (CC). Según la legislación colombiana, debes seleccionar Tarjeta de Identidad (TI).",
                'errors' => [
                    'tipo_documento' => ['Los menores de 18 años deben registrarse con Tarjeta de Identidad (TI).'],
                ],
                'detalles' => [
                    'tipo_documento' => ['Los menores de 18 años deben registrarse con Tarjeta de Identidad (TI).'],
                ],
            ], 422);
        }

        $user = DB::transaction(function () use ($data) {
            $correo = mb_strtolower(trim($data['correo']));
            $user = User::create([
                'rol' => 'paciente',
                'nombre' => trim($data['nombre']),
                'apellido' => trim($data['apellido']),
                'name' => trim($data['nombre']) . ' ' . trim($data['apellido']),
                'email' => $correo,
                'password' => $data['password'],
                'activo' => true,
            ]);

            Paciente::create([
                'user_id' => $user->id,
                'tipo_documento' => $data['tipo_documento'],
                'numero_documento' => trim($data['numero_documento']),
                'telefono' => trim($data['telefono']),
                'fecha_nacimiento' => $data['fecha_nacimiento'],
            ]);

            return $user;
        });

        Auth::logout();
        $request->session()->invalidate();
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'success' => true,
            'user' => $user->toFrontendArray(),
        ], 201);
    }

    public function demoLogin(Request $request): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', 'string', 'in:paciente,medico,profesional,admin,administrador'],
        ]);

        $roleKey = match ($data['role']) {
            'medico' => 'profesional',
            'administrador' => 'admin',
            default => $data['role'],
        };

        $email = self::DEMO_EMAILS[$roleKey] ?? self::DEMO_EMAILS['paciente'];
        $user = User::where('email', $email)->first();

        // Fallback si no está el demo específico
        if (! $user && $roleKey === 'profesional') {
            $user = User::where('email', 'a.martinez@mediturno.co')->first();
        }
        if (! $user && $roleKey === 'paciente') {
            $user = User::where('email', 'camila.restrepo@correo.co')->first();
        }
        if (! $user && $roleKey === 'admin') {
            $user = User::where('email', 'admin@mediturno.co')->first();
        }

        if (! $user) {
            return response()->json([
                'success' => false,
                'error' => 'Usuario demo no encontrado. Ejecuta los seeders.',
            ], 404);
        }

        Auth::logout();
        $request->session()->invalidate();
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'success' => true,
            'user' => $user->toFrontendArray(),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['success' => true]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'correo' => ['required', 'email'],
        ], [
            'correo.required' => 'Ingresa tu correo electrónico.',
            'correo.email' => 'Ingresa un correo electrónico válido.',
        ]);

        $correo = mb_strtolower(trim($data['correo']));
        $throttleKey = 'password-reset:' . $correo . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 3)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return response()->json([
                'success' => false,
                'error' => "Demasiadas solicitudes de recuperación. Intenta nuevamente en {$seconds} segundos.",
                'retry_after' => $seconds,
            ], 429)->header('Retry-After', (string) $seconds);
        }

        RateLimiter::hit($throttleKey, 60);

        $resetUrl = null;
        $user = User::where('email', $correo)->first();
        if ($user && $user->activo) {
            $smtpFailed = false;
            try {
                Password::broker()->sendResetLink(['email' => $correo]);
            } catch (\Throwable $e) {
                $smtpFailed = true;
                \Illuminate\Support\Facades\Log::warning('Error enviando correo de recuperación: ' . $e->getMessage());
            }

            if (($smtpFailed || config('mail.default') === 'log') && ! app()->environment('testing')) {
                $token = Password::broker()->createToken($user);
                $resetUrl = '/restablecer-password?token=' . urlencode($token) . '&email=' . urlencode($user->email);
            }
        }

        $payload = [
            'success' => true,
            'message' => 'Si el correo está registrado y activo en MediTurno, recibirás un enlace de recuperación válido por 60 minutos.',
        ];
        if ($resetUrl) {
            $payload['reset_url'] = $resetUrl;
        }

        return response()->json($payload);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'correo' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'token.required' => 'El token de recuperación es obligatorio.',
            'correo.required' => 'El correo electrónico es obligatorio.',
            'correo.email' => 'Ingresa un correo electrónico válido.',
            'password.required' => 'La nueva contraseña es requerida.',
            'password.min' => 'La nueva contraseña debe tener mínimo 8 caracteres.',
            'password.confirmed' => 'La confirmación de contraseña no coincide.',
        ]);

        $correo = mb_strtolower(trim($data['correo']));

        $status = Password::broker()->reset(
            [
                'email' => $correo,
                'password' => $data['password'],
                'password_confirmation' => $request->input('password_confirmation'),
                'token' => $data['token'],
            ],
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'error' => 'El enlace de restablecimiento es inválido o ha expirado. Solicita uno nuevo.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Tu contraseña ha sido actualizada con éxito. Ya puedes iniciar sesión.',
        ]);
    }
}
