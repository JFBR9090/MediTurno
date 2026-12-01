<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordMediTurno extends Notification
{
    use Queueable;

    public function __construct(public string $token) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $frontendUrl = rtrim((string) config('app.url', 'http://127.0.0.1:8000'), '/');
        $resetUrl = $frontendUrl . '/restablecer-password?token=' . urlencode($this->token) . '&email=' . urlencode($notifiable->email);

        return (new MailMessage)
            ->subject('Restablecer contraseña — MediTurno')
            ->greeting('Hola, ' . ($notifiable->nombre ?: $notifiable->name) . ':')
            ->line('Recibimos una solicitud para restablecer la contraseña de tu cuenta en MediTurno.')
            ->action('Restablecer Contraseña', $resetUrl)
            ->line('Este enlace es de un solo uso y caducará en 60 minutos.')
            ->line('Si no realizaste esta solicitud, puedes ignorar este mensaje de forma segura.');
    }
}
