<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\ResetPasswordMediTurno;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PasswordResetYAvatarTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_recuperacion_de_contrasena_para_todos_los_perfiles_con_token_de_un_solo_uso(): void
    {
        Notification::fake();

        $perfiles = [
            ['email' => 'carlos.mendoza@email.com', 'perfil' => 'paciente'],
            ['email' => 'dr.ramirez@mediturno.com', 'perfil' => 'profesional'],
            ['email' => 'admin@mediturno.com', 'perfil' => 'administrador'],
        ];

        foreach ($perfiles as $item) {
            $user = User::where('email', $item['email'])->firstOrFail();

            $resForgot = $this->postJson('/api/auth/forgot-password', [
                'correo' => $item['email'],
            ]);
            $resForgot->assertOk()->assertJsonPath('success', true);

            $tokenCapturado = null;
            Notification::assertSentTo(
                $user,
                ResetPasswordMediTurno::class,
                function (ResetPasswordMediTurno $notification) use (&$tokenCapturado) {
                    $tokenCapturado = $notification->token;

                    return true;
                }
            );

            $this->assertNotEmpty($tokenCapturado);

            $nuevaClave = 'NuevaClaveSegura2026!';
            $resReset = $this->postJson('/api/auth/reset-password', [
                'token' => $tokenCapturado,
                'correo' => $item['email'],
                'password' => $nuevaClave,
                'password_confirmation' => $nuevaClave,
            ]);
            $resReset->assertOk()->assertJsonPath('success', true);

            // El token debe ser de un solo uso: un segundo intento con el mismo token falla con 422
            $resReuso = $this->postJson('/api/auth/reset-password', [
                'token' => $tokenCapturado,
                'correo' => $item['email'],
                'password' => 'OtraClave2026!',
                'password_confirmation' => 'OtraClave2026!',
            ]);
            $resReuso->assertStatus(422)->assertJsonPath('success', false);

            // El usuario puede iniciar sesión con la nueva contraseña
            $resLogin = $this->postJson('/api/auth/login', [
                'correo' => $item['email'],
                'password' => $nuevaClave,
                'perfil' => $item['perfil'],
            ]);
            $resLogin->assertOk()->assertJsonPath('success', true);
        }
    }

    public function test_subir_y_eliminar_foto_de_perfil_para_todos_los_roles_y_validaciones(): void
    {
        Storage::fake('public');

        $emails = [
            'carlos.mendoza@email.com',
            'dr.ramirez@mediturno.com',
            'admin@mediturno.com',
        ];

        foreach ($emails as $email) {
            $user = User::where('email', $email)->firstOrFail();

            // Validación de formato inválido (PDF rechazado con 422)
            $archivoInvalido = UploadedFile::fake()->create('documento.pdf', 100, 'application/pdf');
            $this->actingAs($user)
                ->postJson('/api/profile/avatar', ['avatar' => $archivoInvalido])
                ->assertStatus(422);

            // Subida válida (PNG real de 1x1 px sin requerir extensión GD)
            $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
            $imagenValida = UploadedFile::fake()->createWithContent('avatar.png', $pngBytes);
            $resUpload = $this->actingAs($user)
                ->postJson('/api/profile/avatar', ['avatar' => $imagenValida]);

            $resUpload->assertOk()
                ->assertJsonPath('success', true);

            $avatarUrl = $resUpload->json('user.avatar_url');
            $this->assertNotNull($avatarUrl);
            $this->assertStringStartsWith('/storage/avatars/', $avatarUrl);

            $user->refresh();
            $this->assertNotNull($user->avatar_path);
            Storage::disk('public')->assertExists($user->avatar_path);

            // Eliminar foto y restaurar respaldo (avatar_url = null)
            $oldPath = $user->avatar_path;
            $resDelete = $this->actingAs($user)->deleteJson('/api/profile/avatar');
            $resDelete->assertOk()
                ->assertJsonPath('success', true)
                ->assertJsonPath('user.avatar_url', null);

            Storage::disk('public')->assertMissing($oldPath);
        }
    }
}
