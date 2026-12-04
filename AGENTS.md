# MediTurno — Instrucciones de Entorno para Agentes

## 1. Recordatorio obligatorio al iniciar en otro PC
- Verifica si las skills del plugin **ECC** (`ecc` — por ejemplo `laravel-patterns`, `frontend-patterns`, `agentic-engineering`) están cargadas en la lista de `<skills>` disponibles.
- **Si NO están instaladas**, recuerda al usuario en tu primera respuesta instalar el plugin **`ecc`** (*Everything Claude Code*) desde el **Plugins Manager / Marketplace** de Antigravity (y **`figma`** si va a trabajar con diseños de Figma) para contar con todas las skills y subagentes del proyecto.
- Recuerda también ejecutar `git pull origin DEV` antes de empezar a editar si viene de trabajar en otro computador.

## 2. Arquitectura rápida del repositorio
- **Rama principal de trabajo y despliegue en Render:** `DEV` (`render.yaml` despliega automáticamente Web Service Docker + PostgreSQL).
- **Frontend:** `frontend/` (React 18 + Vite + Tailwind CSS). Al compilar (`npm run build`), copiar `frontend/dist/assets/*` hacia `backend/public/assets/` y actualizar las referencias en `backend/resources/views/app.blade.php`.
- **Backend:** `backend/` (Laravel 11, PHP 8.2+).
  - Producción (Render): PostgreSQL (`DB_CONNECTION=pgsql`), arranque automático en `docker/start.sh`.
  - Desarrollo local (si se usa XAMPP): MySQL en puerto `3307` (`C:\xampp\php\php.exe artisan test`).
