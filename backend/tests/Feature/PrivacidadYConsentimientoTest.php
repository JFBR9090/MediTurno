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

        // 1. Admin intenta editar paciente sin permiso previo -> 403 y BD intacta
        $this->actingAs($admin)->putJson("/api/pacientes/{$paciente->id}", [
            'nombre' => 'Carlos Modificado',
            'apellido' => 'Mendoza',
            'tipo_documento' => 'CC',
            'telefono' => '3229998877',
            'fecha_nacimiento' => '1992-07-15',
            'correo' => 'carlos.mendoza@email.com',
        ])
            ->assertStatus(403)
            ->assertJsonPath('requiere_permiso', true)
            ->assertJsonPath('permiso_edicion_estado', 'ninguno');

        $this->assertSame('Carlos', $pacienteUser->fresh()->nombre);
        $this->assertSame('3109876543', $paciente->fresh()->telefono);

        // 2. Admin solicita permiso previo al paciente -> 201 pendiente + notificación + auditoría
        $resSol = $this->actingAs($admin)->postJson('/api/admin/permisos-edicion', [
            'entidad_tipo' => 'paciente',
            'entidad_id' => $paciente->id,
            'motivo' => 'Actualización de teléfono de contacto',
        ]);

        $resSol->assertStatus(201)
            ->assertJsonPath('solicitud.estado', 'pendiente');

        $solicitudId = $resSol->json('solicitud.id');
        $this->assertNotNull($solicitudId);

        $this->assertDatabaseHas('notificaciones', [
            'user_id' => $pacienteUser->id,
            'titulo' => 'Solicitud de permiso para editar tus datos',
        ]);
        $this->assertDatabaseHas('auditoria_datos_personales', [
            'solicitud_id' => $solicitudId,
            'accion' => 'permiso_edicion_solicitado',
        ]);

        // Un tercero (médico) no puede aprobar la solicitud del paciente
        $this->actingAs($medicoUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solicitudId}/aprobar")
            ->assertStatus(403);

        // 3. Paciente acepta -> permiso queda en 'aprobada' y admin puede editar de una vez
        $this->actingAs($pacienteUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solicitudId}/aprobar")
            ->assertOk()
            ->assertJsonPath('solicitud.estado', 'aprobada');

        $this->assertDatabaseHas('auditoria_datos_personales', [
            'solicitud_id' => $solicitudId,
            'accion' => 'permiso_edicion_aprobado',
        ]);

        $this->actingAs($admin)->putJson("/api/pacientes/{$paciente->id}", [
            'nombre' => 'Carlos Modificado',
            'apellido' => 'Mendoza',
            'tipo_documento' => 'CC',
            'telefono' => '3229998877',
            'fecha_nacimiento' => '1992-07-15',
            'correo' => 'carlos.mendoza@email.com',
        ])->assertOk();

        $this->assertSame('Carlos Modificado', $pacienteUser->fresh()->nombre);
        $this->assertSame('3229998877', $paciente->fresh()->telefono);
        $this->assertSame('utilizada', SolicitudCambioPerfil::findOrFail($solicitudId)->estado);
        $this->assertDatabaseHas('auditoria_datos_personales', [
            'solicitud_id' => $solicitudId,
            'accion' => 'edicion_admin_autorizada',
        ]);

        // Una edición posterior vuelve a exigir una nueva autorización (403)
        $this->actingAs($admin)->putJson("/api/pacientes/{$paciente->id}", [
            'nombre' => 'Carlos Otro Intento',
            'apellido' => 'Mendoza',
            'tipo_documento' => 'CC',
            'telefono' => '3112223344',
            'fecha_nacimiento' => '1992-07-15',
        ])
            ->assertStatus(403)
            ->assertJsonPath('requiere_permiso', true)
            ->assertJsonPath('permiso_edicion_estado', 'utilizada');

        // 4. Admin solicita permiso para médico y este rechaza -> sigue bloqueado (403) y debe volver a pedir permiso
        $resSolMed = $this->actingAs($admin)->postJson('/api/admin/permisos-edicion', [
            'entidad_tipo' => 'medico',
            'entidad_id' => $medico->id,
        ]);
        $resSolMed->assertStatus(201);
        $solMedId = $resSolMed->json('solicitud.id');

        $this->actingAs($medicoUser)
            ->postJson("/api/profile/solicitudes-cambio/{$solMedId}/rechazar", [
                'motivo_rechazo' => 'No autorizo cambios ahora',
            ])
            ->assertOk()
            ->assertJsonPath('solicitud.estado', 'rechazada');

        $this->assertDatabaseHas('auditoria_datos_personales', [
            'solicitud_id' => $solMedId,
            'accion' => 'solicitud_rechazada',
        ]);

        $this->actingAs($admin)->putJson("/api/medicos/{$medico->id}", [
            'nombre' => 'Dr. Roberto Alterado',
            'tarjeta_profesional' => $medico->tarjeta_profesional,
            'especialidad_id' => $medico->especialidad_id,
            'consultorio' => 'Consultorio 999',
        ])
            ->assertStatus(403)
            ->assertJsonPath('requiere_permiso', true)
            ->assertJsonPath('permiso_edicion_estado', 'rechazada');

        $this->assertSame('Dr. Roberto', $medicoUser->fresh()->nombre);
        $this->assertNotSame('Consultorio 999', $medico->fresh()->consultorio);

        // Tras rechazo, el admin puede solicitar permiso nuevamente
        $this->actingAs($admin)->postJson('/api/admin/permisos-edicion', [
            'entidad_tipo' => 'medico',
            'entidad_id' => $medico->id,
        ])
            ->assertStatus(201)
            ->assertJsonPath('solicitud.estado', 'pendiente');

        // 5. Expiración automática al vencer el plazo razonable (48h)
        $solExpirada = SolicitudCambioPerfil::create([
            'user_afectado_id' => $pacienteUser->id,
            'admin_solicitante_id' => $admin->id,
            'entidad_tipo' => 'paciente',
            'entidad_id' => $paciente->id,
            'cambios_propuestos' => [
                ['campo' => 'permiso_edicion', 'etiqueta' => 'Permiso para editar perfil', 'anterior' => 'Sin autorización', 'propuesto' => 'Permitir edición'],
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
