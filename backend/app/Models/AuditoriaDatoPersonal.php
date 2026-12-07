<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditoriaDatoPersonal extends Model
{
    protected $table = 'auditoria_datos_personales';

    public $timestamps = false;

    protected $fillable = [
        'user_afectado_id',
        'actor_id',
        'accion',
        'campo',
        'valor_anterior',
        'valor_nuevo',
        'solicitud_id',
        'ip_address',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }

    public function userAfectado(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_afectado_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}
