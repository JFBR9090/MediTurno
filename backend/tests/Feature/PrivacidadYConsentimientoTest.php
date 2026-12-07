<?php

namespace Tests\Feature;

use App\Models\AuditoriaDatoPersonal;
use App\Models\Medico;
use App\Models\Notificacion;
use App\Models\Paciente;
use App\Models\SolicitudCambioPerfil;
use App\Models\User;
use App\Support\DocumentMasker;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrivacidadYConsentimientoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_enmascaramiento_de_documento_en_todas_las_respuestas_sin_alterar_bd(): void
    {
        $this->assertSame('10****456', DocumentMasker::mask('101234456'));
        $this->assertSame('CC 10****456', DocumentMasker::maskWithType('CC', '101234456'));
        $this->assertSame('79****05', DocumentMasker::mask('79842105'));
        $this->assertSame('ca*******ndoza@email.com', DocumentMasker::maskEmail('carlos.mendoza@email.com'));

        $pacienteUser = User::where('email', 'carlos.mendoza@email.com')->firstOrFail();
        $docReal = $pacienteUser->paciente->numero_documento; // 1029384756
        $correoReal = $pacienteUser->email;
        $docEsperado = DocumentMasker::mask($docReal);
        $correoEsperado = DocumentMasker::maskEmail($correoReal);

        // 1. Respuesta /api/auth/me nunca envía documento ni correo completos
        $meRes = $this->actingAs($pacienteUser)->getJson('/api/auth/me');
        $meRes->assertOk()
            ->assertJsonPath('user.numero_documento', $docEsperado)
            ->assertJsonPath('user.correo', $correoEsperado);
        $this->assertNotSame($docReal, $meRes->json('user.numero_documento'));
        $this->assertNotSame($correoReal, $meRes->json('user.correo'));

        // 2. Listado /api/pacientes (Admin), /api/medicos y /api/citas también enmascaran
        $admin = User::where('email', 'admin@mediturno.com')->firstOrFail();
        $pacListRes = $this->actingAs($admin)->getJson('/api/pacientes');
        $pacListRes->assertOk();
        $this->assertStringNotContainsString($docReal, $pacListRes->getContent());
        $this->assertStringNotContainsString($correoReal, $pacListRes->getContent());

        $medListRes = $this->actingAs($admin)->getJson('/api/medicos');
        $medListRes->assertOk();
        $this->assertStringNotContainsString('dr.ramirez@mediturno.com', $medListRes->getContent());

        $citasRes = $this->actingAs($admin)->getJson('/api/citas');
        $citasRes->assertOk();
        $this->assertStringNotContainsString($docReal, $citasRes->getContent());

        // 3. Los valores reales en la BD permanecen intactos
        $this->assertSame($docReal, $pacienteUser->paciente->fresh()->numero_documento);
        $this->assertSame($correoReal, $pacienteUser->fresh()->email);
    }

    public function test_autoedicion_de_paciente_con_validacion_auditoria_y_restriccion_de_rol(): void
    {
        $pacienteUser = User::where('email', 'carlos.mendoza@email.com')->firstOrFail();
        $medicoUser = User::where('email', 'dr.ramirez@mediturno.com')->firstOrFail();

        // Restricción: un profesional no puede usar el endpoint de autoedición del paciente
        $this->actingAs($medicoUser)
            ->putJson('/api/profile/personal', [
                'nombre' => 'Roberto',
                'apellido' => 'Ramírez',
                'tipo_documento' => 'CC',
                'telefono' => '3001112233',
                'fecha_nacimiento' => '1985-05-10',
            ])
            ->assertStatus(403);

        // Inmutabilidad: paciente no puede modificar su número de documento
        $this->actingAs($pacienteUser)
            ->putJson('/api/profile/personal', [
                'nombre' => 'Carlos',
                'apellido' => 'Mendoza',
                'tipo_documento' => 'CC',
                'numero_documento' => '9999999999',
                'telefono' => '3109876543',
                'fecha_nacimiento' => '1992-07-15',
            ])
            ->assertStatus(422);
        $this->assertSame('1029384756', $pacienteUser->paciente->fresh()->numero_documento);

        // Validación Decreto 1260: menor de 18 años no puede usar CC
        $this->actingAs($pacienteUser)
            ->putJson('/api/profile/personal', [
                'nombre' => 'Carlos',
                'apellido' => 'Mendoza',
                'tipo_documento' => 'CC',
                'telefono' => '3109876543',
                'fecha_nacimiento' => Carbon::now()->subYears(15)->format('Y-m-d'),
            ])
            ->assertStatus(422);

        // Edición válida conservando documento y correo reales
        $resOk = $this->actingAs($pacienteUser)
            ->putJson('/api/profile/personal', [
                'nombre' => 'Carlos Andrés',
                'apellido' => 'Mendoza',
                'tipo_documento' => 'CC',
                'telefono' => '3150001122',
                'fecha_nacimiento' => '1992-07-15',
            ]);

        $resOk->assertOk()
            ->assertJsonPath('user.nombre', 'Carlos Andrés')
            ->assertJsonPath('user.telefono', '3150001122');

        // Documento y correo reales intactos en BD
        $this->assertSame('1029384756', $pacienteUser->paciente->fresh()->numero_documento);
        $this->assertSame('carlos.mendoza@email.com', $pacienteUser->fresh()->email);

        // Auditoría registrada
        $this->assertDatabaseHas('auditoria_datos_personales', [
            'user_afectado_id' => $pacienteUser->id,
            'actor_id' => $pacienteUser->id,
            'accion' => 'autoedicion_paciente',
            'campo' => 'telefono',
            'valor_nuevo' => '3150001122',
        ]);

        // Revelación de documento y correo exige la contraseña correcta de la cuenta
        $this->actingAs($pacienteUser)
            ->postJson('/api/profile/revelar-documento', ['password' => 'clave-erronea'])
            ->assertStatus(422);

        $this->actingAs($pacienteUser)
            ->postJson('/api/profile/revelar-documento', ['password' => 'paciente123'])
            ->assertOk()
            ->assertJsonPath('numero_documento', '1029384756')
            ->assertJsonPath('correo', 'carlos.mendoza@email.com');
    }

    public function test_flujo_completo_de_solicitud_aprobacion_rechazo_y_expiracion_por_admin(): void
    {
        $admin = User::where('email', 'admin@mediturno.com')->firstOrFail();
        $pacienteUser = User::where('email', 'carlos.mendoza@email.com')->firstOrFail();
        $paciente = $pacienteUser->paciente;
        $medicoUser = User::where('email', 'dr.ramirez@mediturno.com')->firstOrFail();
        $medico = $medicoUser->medico;

        // 1. Admin intenta modificar datos de un paciente -> NO se aplica de inmediato (202)
        $resSol = $this->actingAs($admin)->putJson("/api/pacientes/{$paciente->id}", [
            'nombre' => 'Carlos Modificado',
            'apellido' => 'Mendoza',
            'tipo_documento' => 'CC',
            'telefono' => '3229998877',
            'fecha_nacimiento' => '1992-07-15',
            'correo' => 'carlos.mendoza@email.com',
        ]);

        $resSol->assertStatus(202)
            ->assertJsonPath('requiere_consentimiento', true);

        $solicitudId = $resSol->json('solicitud.id');
        $this->assertNotNull($solicitudId);

        // El dato en BD NO debe haber cambiado todavía
        $this->assertSame('Carlos', $pacienteUser->fresh()->nombre);
        $this->assertSame('3109876543', $paciente->fresh()->telefono);

        // Notificación enviada al paciente
        $this->assertDatabaseHas('notificaciones', [
            'user_id' => $pacienteUser->id,
            'titulo' => 'Autorización de cambio de datos personales',
        ]);

        // Un tercero (médico) no puede aprobar la solicitud del paciente
        $this->actingAs($medicoUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solicitudId}/aprobar")
            ->assertStatus(403);

        // 2. Paciente aprueba -> los cambios se aplican y se auditan
        $this->actingAs($pacienteUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solicitudId}/aprobar")
            ->assertOk()
            ->assertJsonPath('solicitud.estado', 'aprobada');

        $this->assertSame('Carlos Modificado', $pacienteUser->fresh()->nombre);
        $this->assertSame('3229998877', $paciente->fresh()->telefono);
        $this->assertDatabaseHas('auditoria_datos_personales', [
            'solicitud_id' => $solicitudId,
            'accion' => 'solicitud_aprobada',
        ]);

        // 3. Admin solicita cambio para profesional médico y el médico lo rechaza -> NO se aplica
        $resMed = $this->actingAs($admin)->putJson("/api/medicos/{$medico->id}", [
            'nombre' => 'Dr. Roberto Alterado',
            'correo' => 'dr.ramirez@mediturno.com',
            'tarjeta_profesional' => $medico->tarjeta_profesional,
            'especialidad_id' => $medico->especialidad_id,
            'consultorio' => 'Consultorio 999',
        ]);
        $resMed->assertStatus(202);
        $solMedId = $resMed->json('solicitud.id');

        $this->actingAs($medicoUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solMedId}/rechazar", [
                'motivo_rechazo' => 'Consultorio incorrecto',
            ])
            ->assertOk()
            ->assertJsonPath('solicitud.estado', 'rechazada');

        $this->assertSame('Dr. Roberto', $medicoUser->fresh()->nombre);
        $this->assertNotSame('Consultorio 999', $medico->fresh()->consultorio);
        $this->assertDatabaseHas('auditoria_datos_personales', [
            'solicitud_id' => $solMedId,
            'accion' => 'solicitud_rechazada',
        ]);

        // 4. Expiración automática al vencer el plazo razonable (48h)
        $solExpirada = SolicitudCambioPerfil::create([
            'user_afectado_id' => $pacienteUser->id,
            'admin_solicitante_id' => $admin->id,
            'entidad_tipo' => 'paciente',
            'entidad_id' => $paciente->id,
            'cambios_propuestos' => [
                ['campo' => 'telefono', 'etiqueta' => 'Teléfono', 'anterior' => '3229998877', 'propuesto' => '3000000000'],
            ],
            'estado' => 'pendiente',
            'expira_en' => Carbon::now('America/Bogota')->subMinute(),
        ]);

        $this->actingAs($pacienteUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solExpirada->id}/aprobar")
            ->assertStatus(400);

        $this->assertSame('expirada', $solExpirada->fresh()->estado);
        $this->assertSame('3229998877', $paciente->fresh()->telefono);
    }
}
