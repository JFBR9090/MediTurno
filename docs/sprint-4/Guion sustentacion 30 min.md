# Guion de Sustentación y Venta del Producto — MediTurno (30 Minutos)

**URL en vivo:** https://mediturno-lkt7.onrender.com  
**Duración total:** 30 minutos (25 min presentación + demo en vivo / 5 min preguntas)

---

## Distribución del Tiempo

| Bloque | Tiempo | Objetivo |
| :--- | :---: | :--- |
| **1. Apertura y Problema Real** | 00:00 – 04:00 (4 min) | Conectar con el dolor del cliente (consultorios sin control de citas). |
| **2. Propuesta de Valor MediTurno** | 04:00 – 07:00 (3 min) | Presentar la solución y por qué supera a WhatsApp, Excel o HIS costosos. |
| **3. Demo en Vivo (Los 3 Perfiles)** | 07:00 – 20:00 (13 min) | Mostrar el MVP funcionando en `https://mediturno-lkt7.onrender.com`. |
| **4. Arquitectura, Seguridad y Calidad** | 20:00 – 25:00 (5 min) | Demostrar solidez técnica (PostgreSQL/MySQL, RBAC, `409`, 25 tests). |
| **5. Cierre Comercial y Preguntas** | 25:00 – 30:00 (5 min) | Resumir beneficios, escalabilidad y responder al jurado/cliente. |

---

## Guion Detallado Bloque por Bloque

### Bloque 1: Apertura y Problema Real (Min 0:00 – 4:00)
- **Gancho inicial:** *"¿Cuántas veces un paciente llama a un consultorio, nadie contesta, o le dan una cita por WhatsApp y cuando llega resulta que ese horario ya estaba ocupado por otro paciente?"*
- **Dolores que resolvemos:**
  1. Citas duplicadas o solapadas en agendas de papel o Excel.
  2. Pacientes que cancelan 10 minutos antes y dejan huecos perdidos.
  3. Falta de historial y métricas para el dueño o administrador del consultorio.
- **Transición:** *"Para resolver esto de raíz sin pagar software hospitalario impagable, creamos **MediTurno**."*

### Bloque 2: Propuesta de Valor (Min 4:00 – 7:00)
- **Qué es MediTurno:** Plataforma web responsiva todo-en-uno para consultorios y centros médicos pequeños/medianos.
- **3 pilares de venta:**
  1. **Cero citas duplicadas:** Bloqueo transaccional real en base de datos.
  2. **Autogestión 24/7:** El paciente reserva, reprograma o cancela cumpliendo la regla de 2 horas, sin congestionar recepción.
  3. **Control total por roles:** Paciente, Profesional Médico y Administrador aislados y seguros desde el primer segundo (*Gatekeeper*).

### Bloque 3: Demo en Vivo sobre Producción (Min 7:00 – 20:00)
> Abrir **https://mediturno-lkt7.onrender.com** en pantalla completa.

1. **Gatekeeper y Experiencia Visual (2 min):**
   - Mostrar la pantalla inicial **Gatekeeper**: nadie ve datos clínicos ni catálogos sin autenticarse.
   - Mostrar el selector de **3 perfiles** (*Paciente*, *Profesional de salud*, *Administrador*).
   - Activar y desactivar el **Modo Oscuro** (explicar ergonomía visual en turnos médicos nocturnos y persistencia).
2. **Flujo del Paciente (5 min):**
   - Ingresar con el acceso **Paciente Demo** (o credenciales).
   - Ir a **Reservar Cita**: usar el buscador predictivo por especialidad/médico.
   - Mostrar el **carrusel de días hábiles** + abrir el **Mini Calendario Desplegable** (resaltar días pasados bloqueados y consulta en tiempo real).
   - Activar el interruptor QA **Simular Concurrencia (Error 409)** → demostrar cómo el sistema protege el turno y refresca franjas sin recargar la página.
   - Desactivar el interruptor y completar la reserva → mostrar el **Voucher Digital (`MT-YYYYMM-XXXX`)**, botón de imprimir y enlace directo a **WhatsApp Web**.
   - Ir a **Mis Citas**: mostrar separación *Programadas* vs *Historial*, regla de **2 horas** (botón bloqueado con tooltip si falta menos de 2 h) y **Reprogramación**.
   - Mostrar cambio de **foto de perfil (Avatar)** en el menú de usuario.
3. **Flujo del Profesional Médico (3 min):**
   - Cerrar sesión (o cambiar al perfil médico) y entrar como **Profesional de salud**.
   - Mostrar su **Agenda del Día** (aislada: solo ve sus propios pacientes y motivos de consulta).
   - Marcar una cita como **Completada** o **No asistió** → demostrar que la cita queda inmutable y notifica al paciente.
4. **Flujo del Administrador (3 min):**
   - Entrar como **Administrador**.
   - Mostrar los **5 KPIs en tiempo real** desde PostgreSQL.
   - Recorrer pestañas: **Profesionales** (alta + configuración de horarios semanales sin solapamiento), **Especialidades**, **Pacientes** y **Reportes y Citas** (filtrar y descargar **CSV** en vivo).

### Bloque 4: Arquitectura, Seguridad y Calidad (Min 20:00 – 25:00)
- **Stack moderno:** Laravel 11 (PHP 8.2) + React 18 / Vite 5 / Tailwind CSS 3 + PostgreSQL en producción (Render + Docker) / MySQL 8.0 en desarrollo.
- **Seguridad real:**
  - Sesiones con cookies `HttpOnly` cifradas (sin tokens expuestos en `localStorage`).
  - Hashing `bcrypt`, middleware RBAC (`EnsureUserHasRole`), bloqueo por cruce de perfiles (`403`) y protección contra fuerza bruta (`RateLimiter` a 5 intentos → `429` con `Retry-After`).
  - Cumplimiento de **Ley 1581 de 2012** (tratamiento de datos) y **Decreto 1260 de 1970** (`TI` obligatoria para menores de 18 años).
- **Calidad comprobada:**
  - **25 pruebas automatizadas / 190 aserciones** pasando en verde (`php artisan test`).
  - Verificación en vivo de salud del servidor (`/api/health` conectado a PostgreSQL en ~1–2 ms).

### Bloque 5: Cierre Comercial y Preguntas (Min 25:00 – 30:00)
- **Cierre:** *"MediTurno no es solo una maqueta académica: está desplegado en la nube, probado contra concurrencia y ataques de fuerza bruta, y listo para que cualquier consultorio empiece a agendar hoy mismo en menos de 3 minutos por paciente."*
- **Posibles preguntas del evaluador y respuestas clave:**
  - *¿Qué pasa si dos pacientes reservan exactamente al mismo milisegundo?* → El backend usa `DB::transaction` + `lockForUpdate()`; el primero guarda (`201`) y el segundo recibe `409 Conflict`.
  - *¿Dónde están las contraseñas o tokens en el navegador?* → Nunca en `localStorage`; usamos cookies `HttpOnly` cifradas por Laravel.
  - *¿Se puede escalar a recordatorios por correo o múltiples sedes?* → Sí, la arquitectura API REST + servicios (`AgendaDisponibilidadService`) permite conectarlo sin reescribir el núcleo.
