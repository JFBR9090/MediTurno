<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('solicitudes_cambio_perfil', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_afectado_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('admin_solicitante_id')->constrained('users')->cascadeOnDelete();
            $table->string('entidad_tipo', 20); // 'paciente' | 'medico'
            $table->unsignedBigInteger('entidad_id');
            $table->json('cambios_propuestos');
            $table->string('estado', 20)->default('pendiente'); // 'pendiente' | 'aprobada' | 'rechazada' | 'expirada'
            $table->timestamp('expira_en');
            $table->timestamp('respondido_en')->nullable();
            $table->string('motivo_rechazo', 255)->nullable();
            $table->timestamps();

            $table->index(['user_afectado_id', 'estado'], 'idx_solicitud_usuario_estado');
        });

        Schema::create('auditoria_datos_personales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_afectado_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('actor_id')->constrained('users')->cascadeOnDelete();
            $table->string('accion', 60);
            $table->string('campo', 80);
            $table->string('valor_anterior', 255)->nullable();
            $table->string('valor_nuevo', 255)->nullable();
            $table->unsignedBigInteger('solicitud_id')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['user_afectado_id', 'created_at'], 'idx_auditoria_usuario_fecha');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auditoria_datos_personales');
        Schema::dropIfExists('solicitudes_cambio_perfil');
    }
};
