<?php

namespace App\Support;

class DocumentMasker
{
    /**
     * Enmascara un número de documento dejando visibles los primeros 2 caracteres
     * y censurando la mitad con asteriscos (ej. 101234456 -> 10****456).
     */
    public static function mask(?string $numero): ?string
    {
        if ($numero === null) {
            return null;
        }

        $clean = trim($numero);
        if ($clean === '') {
            return '';
        }

        $len = mb_strlen($clean, 'UTF-8');

        if ($len <= 2) {
            return mb_substr($clean, 0, 1, 'UTF-8') . str_repeat('*', max(1, $len - 1));
        }

        if ($len <= 4) {
            return mb_substr($clean, 0, 2, 'UTF-8') . str_repeat('*', $len - 2);
        }

        $maskLen = (int) floor($len / 2);
        $tailLen = max(1, $len - 2 - $maskLen);

        return mb_substr($clean, 0, 2, 'UTF-8')
            . str_repeat('*', $maskLen)
            . mb_substr($clean, -$tailLen, null, 'UTF-8');
    }

    /**
     * Enmascara el documento incluyendo su tipo (ej. CC 10****456).
     */
    public static function maskWithType(?string $tipo, ?string $numero): string
    {
        $masked = self::mask($numero);
        if ($masked === null || $masked === '') {
            return '';
        }

        return trim(($tipo ?: 'CC') . ' ' . $masked);
    }

    /**
     * Enmascara un correo electrónico manteniendo los primeros 2 caracteres del usuario
     * y censurando el centro con asteriscos (ej. ju******ez@gmail.com).
     */
    public static function maskEmail(?string $email): ?string
    {
        if ($email === null) {
            return null;
        }

        $clean = trim($email);
        if ($clean === '' || ! str_contains($clean, '@')) {
            return $clean;
        }

        [$local, $domain] = explode('@', $clean, 2);

        return self::mask($local) . '@' . $domain;
    }

    /**
     * Indica si un valor recibido desde el cliente corresponde a un dato enmascarado.
     */
    public static function isMasked(?string $value): bool
    {
        return $value !== null && str_contains($value, '*');
    }
}
