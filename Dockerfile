FROM php:8.2-cli

# Dependencias del sistema y extensiones PHP para MySQL y PostgreSQL
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    libpq-dev \
    libzip-dev \
    libpng-dev \
    libjpeg62-turbo-dev \
    libfreetype6-dev \
    libonig-dev \
    libxml2-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo_mysql pdo_pgsql pgsql mbstring xml bcmath zip gd \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copiar backend (incluye public/assets con el frontend ya compilado)
COPY backend/ /app/

# Instalar dependencias de producción
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Directorios de almacenamiento y enlace público
RUN mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache storage/app/public/avatars bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache \
    && php artisan storage:link || true

COPY docker/start.sh /start.sh
RUN sed -i 's/\r$//' /start.sh && chmod +x /start.sh

EXPOSE 10000

CMD ["/start.sh"]
