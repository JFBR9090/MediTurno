#!/usr/bin/env bash
set -e

cd /app

# Limpiar cachés previas y ejecutar migraciones en Render
php artisan config:clear
php artisan route:clear
php artisan view:clear

php artisan migrate --force

# Cargar datos iniciales (seeders) automáticamente solo si la tabla users está vacía
USER_COUNT=$(php -r "
require 'vendor/autoload.php';
\$app = require 'bootstrap/app.php';
\$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
try {
    echo \App\Models\User::count();
} catch (\Throwable \$e) {
    echo '0';
}
")

if [ "$USER_COUNT" = "0" ]; then
  echo "Base de datos vacía detectada: ejecutando DatabaseSeeder..."
  php artisan db:seed --force
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT:-10000}"
