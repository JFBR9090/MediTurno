<?php

namespace App\Models;

use App\Support\DocumentMasker;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SolicitudCambioPerfil extends Model
{
    protected $table = 'solicitudes_cambio_perfil';

    protected $fillable = [
        'user_afectado_id',
        'admin_solicitante_id',
        'entidad_tipo',
        'entidad_id',
        'cambios_propuestos',
        'estado',
        'expira_en',
        'respondido_en',
        'motivo_rechazo',
    ];

    protected function casts(): array
    {
        return [
            'cambios_propuestos' => 'array',
            'expira_en' => 'datetime',
            'respondido_en' => 'datetime',
        ];
    }

    public function userAfectado(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_afectado_id');
    }

    public function adminSolicitante(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_solicitante_id');
    }

    public function toFrontendArray(): array
    {
        $this->loadMissing(['adminSolicitante']);

        $cambiosVisibles = collect($this->cambios_propuestos ?? [])->map(function (array $item) {
            $campo = $item['campo'] ?? '';
            $anterior = $item['anterior'] ?? null;
            $propuesto = $item['propuesto'] ?? null;

            if ($campo === 'numero_documento') {
                $anterior = DocumentMasker::mask($anterior !== null ? (string) $anterior : null);
                $propuesto = DocumentMasker::mask($propuesto !== null ? (string) $propuesto : null);
            } elseif ($campo === 'correo') {
                $anterior = DocumentMasker::maskEmail($anterior !== null ? (string) $anterior : null);
                $propuesto = DocumentMasker::maskEmail($propuesto !== null ? (string) $propuesto : null);
            }

            return [
                'campo' => $campo,
                'etiqueta' => $item['etiqueta'] ?? $campo,
                'anterior' => $anterior,
                'propuesto' => $propuesto,
            ];
        })->values()->all();

        $adminNombre = trim(
            ($this->adminSolicitante?->nombre ?? '') . ' ' . ($this->adminSolicitante?->apellido ?? '')
        ) ?: ($this->adminSolicitante?->name ?? 'Administrador');

        return [
            'id' => $this->id,
            'entidad_tipo' => $this->entidad_tipo,
            'entidad_id' => $this->entidad_id,
            'admin_nombre' => $adminNombre,
            'estado' => $this->estado,
            'cambios' => $cambiosVisibles,
            'expira_en' => $this->expira_en?->toIso8601String(),
            'respondido_en' => $this->respondido_en?->toIso8601String(),
            'motivo_rechazo' => $this->motivo_rechazo,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
