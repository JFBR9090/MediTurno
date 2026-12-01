<!-- Portada según Normas APA (7.ª edición) -->

<div align="center">

**Informe Técnico de Entrega — Sprint 3: Sistema Web de Gestión y Programación de Citas Médicas MediTurno**

<br><br>

Juan Fernando Bahamón Ramírez  
Centro de la Industria, la Empresa y los Servicios – Regional Huila, Servicio Nacional de Aprendizaje (SENA)  
Tecnólogo en Análisis y Desarrollo de Software — Ficha 3413988  
Instructor: Javier Humberto Pinto Díaz  
30 de noviembre de 2026

</div>

---

## Resumen

El presente informe documenta el desarrollo, integración, validación y entrega oficial del **Sprint 3** del proyecto **MediTurno**, una aplicación web orientada a la gestión y programación de citas médicas bajo arquitectura cliente-servidor. La solución integra un backend en **Laravel 11 (PHP 8.2)** con base de datos relacional **MySQL 8.0** y un frontend en **React 18**, **Vite 5** y **Tailwind CSS 3**, cumpliendo con los requisitos funcionales y no funcionales definidos en la Especificación de Requisitos de Software (SRS v1.3.0). Durante este sprint se consolidó la tríada de roles institucionales (*Paciente*, *Profesional Médico* y *Administrador*) mediante un *Gatekeeper* inicial obligatorio con protección contra fuerza bruta (`429 Too Many Requests`), se implementó el Modo Oscuro Universal persistente con paleta cromática accesible, se integró el Mini Calendario Desplegable en el flujo de reserva, se eliminaron todos los datos simulados (*mocks*) del cliente y se ejecutó la suite completa de pruebas de integración automatizadas con PHPUnit sobre `mediturno_test`, alcanzando el 100 % de éxito en 23 pruebas y 127 aserciones.

*Palabras clave:* citas médicas, Laravel 11, React 18, MySQL 8.0, RBAC, control de concurrencia, Sprint 3, MediTurno.

---

## 1. Introducción

La programación manual de citas médicas mediante llamadas telefónicas, mensajería instantánea o agendas físicas genera duplicidad de turnos, pérdida de trazabilidad, demoras en cancelaciones y ausencia de indicadores administrativos. Para dar respuesta a esta problemática, el proyecto **MediTurno** centraliza la administración de pacientes, profesionales de la salud, especialidades médicas, agendas de disponibilidad y citas en una plataforma web responsiva.

En el marco del **Sprint 3** (aplicación integrada), el objetivo principal consistió en conectar de extremo a extremo todas las interfaces del cliente React con la API REST de Laravel y la base de datos MySQL, garantizar el cumplimiento estricto de las reglas de negocio y seguridad, eliminar cualquier dato estático de prueba en el frontend y validar el sistema mediante pruebas automatizadas de integración.

---

## 2. Arquitectura e Integración del Sistema

El sistema opera bajo una arquitectura cliente-servidor en tres capas desacopladas:

1. **Capa de Presentación (Frontend):** Desarrollada con React 18, React Router DOM v6, Tailwind CSS 3 y Lucide React. Toda comunicación con el servidor se canaliza a través del cliente HTTP centralizado `frontend/src/services/api.js` utilizando `credentials: 'include'` para el transporte seguro de cookies de sesión `HttpOnly` cifradas, sin almacenar tokens en `localStorage`.
2. **Capa de Lógica de Negocio (Backend API REST):** Implementada en Laravel 11 bajo patrón Modelo-Vista-Controlador (MVC) y capa de servicios (`AgendaDisponibilidadService`). Incluye autenticación basada en sesiones, middleware `EnsureUserHasRole` para Control de Acceso Basado en Roles (RBAC), limitador de tasa (`RateLimiter`) y transacciones atómicas con bloqueo pesimista (`DB::transaction` y `lockForUpdate()`).
3. **Capa de Persistencia (Base de Datos):** Motor MySQL 8.0 con dos esquemas diferenciados: `mediturno` para desarrollo/operación y `mediturno_test` para ejecución aislada de pruebas automatizadas PHPUnit.

---

## 3. Entregables Implementados en el Sprint 3

### 3.1. Construcción de Interfaces y Identidad Visual

- **Gatekeeper Inicial Obligatorio (`LoginPage.jsx` y `RegistroPage.jsx`):** Pantalla única de acceso sin exposición previa de catálogos ni información sensible. Incluye selector obligatorio entre los tres perfiles institucionales (*Pacientes*, *Profesionales Médicos*, *Administrador*), botones de acceso demo rápido y temporizador visual ante bloqueo temporal por fuerza bruta (`429`). En `/registro` se valida la regla legal de edad y documento (Decreto 1260 de 1970: menores de 18 años obligados a `TI`, bloqueo de `CC`) y la aceptación de la política de tratamiento de datos (Ley 1581 de 2012).
- **Modo Oscuro Universal Persistente (`ThemeContext.jsx`, `ThemeToggle.jsx`, `tailwind.config.js`, `index.css`):** Conmutador accesible en la barra de navegación (`Navbar.jsx`) y en la cabecera del Gatekeeper que alterna la clase `.dark` en `<html>`, persiste la preferencia en `localStorage ('mediturno_theme')` y respeta `prefers-color-scheme`. Se aplicó la paleta unificada en Modo Claro (`#FAF9F6` fondo principal, `#FFFFFF` tarjetas, `#1A241E` texto principal, `#526358` texto secundario, `#3B6E52` color primario, `#C88A55` acento) y Modo Oscuro (`#121714` fondo principal, `#1C2420` tarjetas, `#ECF2EE` texto principal, `#9EB0A4` texto secundario, `#6EE7B7` color primario, `#FBBF24` acento) en los 18 componentes de la interfaz.
- **Módulo Paciente (`ReservarCitaPage.jsx`, `SelectorSlots.jsx`, `MiniCalendarioDesplegable.jsx`, `VoucherConfirmacion.jsx`, `MisCitasPage.jsx`):** Buscador predictivo de especialidades y médicos activos, carrusel de días hábiles, Mini Calendario Desplegable interactivo con navegación mensual en español y bloqueo de fechas pasadas, interruptor QA *Simular Concurrencia (Error 409)*, voucher digital con código `MT-YYYYMM-XXXX`, impresión (`window.print()`), enlace a WhatsApp Web (`https://wa.me/...`) y gestión de citas separada en *Programadas* e *Historial* con modales de cancelación y reprogramación.
- **Módulo Profesional Médico (`AgendaMedicoPage.jsx`):** Agenda diaria filtrable por *Hoy*, fecha específica o *Historial Completo*, con contadores de turnos y cierre inmutable a estados `completada` o `no_asistio`.
- **Módulo Administrador (`DashboardAdminPage.jsx` y modales):** Cinco tarjetas KPI en tiempo real desde MySQL y pestañas de gestión para *Profesionales* (alta con agenda estándar Lun-Vie, activación/desactivación, horarios semanales sin solapamiento y bloqueos), *Especialidades* (CRUD y toggle), *Pacientes* y *Reportes y Citas* con filtros combinables y exportación `.csv`.
- **Estados Visuales Globales:** Implementación transversal de `SkeletonLoader`, `EmptyState`, `Toast` y campana de notificaciones internas.

### 3.2. Integración API REST y Eliminación de Datos Simulados (*Mocks*)

- Se conectaron todas las vistas con los endpoints reales de Laravel (`/api/auth/*`, `/api/especialidades`, `/api/medicos`, `/api/pacientes`, `/api/horarios/*`, `/api/citas/*`, `/api/reportes/citas`, `/api/notificaciones/*`, `/api/health`).
- Se actualizó `frontend/src/services/api.js` y `LoginPage.jsx` para capturar la cabecera HTTP `Retry-After` en respuestas `429 Too Many Requests` e interceptar errores `401`, `403`, `409` y `422`.
- Se extrajo la utilidad de fechas hábiles a `frontend/src/utils/dateUtils.js`, actualizando `ReservarCitaPage.jsx` y eliminando por completo `frontend/src/data/mockData.js`.

### 3.3. Reglas de Negocio y Seguridad

- Hashing `bcrypt` de contraseñas, sesiones `HttpOnly` cifradas y bloqueo de cruce de perfiles (`403 Forbidden`).
- Prevención de fuerza bruta con `RateLimiter` tras 5 intentos fallidos por 60 segundos (`429 Too Many Requests`).
- Bloqueo pesimista (`DB::transaction` + `lockForUpdate()`) para evitar solapamientos (`409 Conflict`), prohibición de reservas en fechas pasadas (`400 Bad Request`), regla de anticipación mínima de 2 horas (120 minutos) para cancelar o reprogramar, inmutabilidad de citas cerradas y trazabilidad automática en `historial_citas` y `notificaciones`.

---

## 4. Resultados de Pruebas de Integración y Compilación

Se configuró el entorno local (`backend/.env`), se crearon las bases de datos `mediturno` y `mediturno_test` en MySQL 8.0, se ejecutaron las migraciones y *seeders* (`php artisan migrate:fresh --seed`) y se validó la suite completa de pruebas automatizadas junto con la compilación de producción del frontend.

**Tabla 1**  
*Resumen de verificación técnica del Sprint 3*

| Verificación | Comando / Recurso | Resultado Observado | Estado |
| :--- | :--- | :--- | :---: |
| Salud de API y MySQL | `GET http://127.0.0.1:8000/api/health` | `status: UP`, `driver: mysql`, `CONNECTED` (2.88 ms) | Aprobado |
| Suite de pruebas PHPUnit | `php artisan test` (sobre `mediturno_test`) | 23 pruebas ejecutadas, 127 aserciones, 0 fallos (5.39 s) | Aprobado |
| Compilación Frontend | `npm run build` (`vite build`) | 1602 módulos transformados, bundle generado en 4.64 s | Aprobado |

*Nota.* Fuente: Elaboración propia a partir de la ejecución directa en el entorno local de MediTurno (2026).

**Tabla 2**  
*Cobertura de casos de prueba automatizados (CP-01 a CP-21)*

| Suite de Pruebas | Casos Cubiertos | Validación Principal |
| :--- | :---: | :--- |
| `PlanPruebasMvpTest` | `CP-01`, `CP-01b`, `CP-01c`, `CP-02` a `CP-14` | Registro con validación `TI`/`CC`, login, catálogo, slots, reserva `201`, conflicto `409`, fecha pasada `400`, cancelación $\ge 2\text{ h}$, reprogramación, agenda médica, aislamiento `403` y reportes admin. |
| `AgendaDisponibilidadTest` | `CP-06`, `CP-21` | Generación de calendario hábil y descuento de citas activas y bloqueos. |
| `CitaTransaccionalTest` | `CP-07`, `CP-08`, `CP-10`, `CP-12` | Transaccionalidad `lockForUpdate()`, regla de 2 horas y control RBAC. |
| `SeguridadAutenticacionTest` | `CP-15` a `CP-19` | Selección de perfil, rechazo por cruce `403`, fuerza bruta `429` con `Retry-After`, middleware `EnsureUserHasRole` y logout con invalidación. |
| Verificación Frontend (`vite build`) | `CP-20`, `CP-21` | Modo Oscuro persistente en `localStorage` y Mini Calendario Desplegable integrado sin mocks. |

*Nota.* Fuente: Elaboración propia con base en las suites de `backend/tests/Feature/` (2026).

---

## 5. Guía de Despliegue Local y Credenciales Demo

Para levantar el entorno completo en una máquina local con XAMPP (PHP 8.2+ y MySQL 8.0) y Node.js LTS:

1. **Base de datos y Backend (Laravel):**
   ```powershell
   cd backend
   copy .env.example .env
   php artisan key:generate
   php artisan migrate:fresh --seed
   php artisan serve
   ```
   *(Disponible en `http://127.0.0.1:8000`)*
2. **Frontend (React + Vite):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   *(Disponible en `http://localhost:5173/`)*

**Tabla 3**  
*Credenciales de acceso rápido para auditoría por perfil*

| Perfil Institucional | Acceso Demo en UI | Ruta Destino |
| :--- | :--- | :--- |
| Paciente | Botón **Paciente Demo** | `/paciente/citas` |
| Profesional Médico | Botón **Médico Demo** | `/medico/agenda` |
| Administrador | Botón **Admin Demo** | `/admin/dashboard` |

*Nota.* Los accesos demo inician sesión real contra los registros sembrados en MySQL mediante `POST /api/auth/demo`.

---

## Referencias

Congreso de Colombia. (2012). *Ley Estatutaria 1581 de 2012: Por la cual se dictan disposiciones generales para la protección de datos personales*. Diario Oficial No. 48.587.

Laravel LLC. (2024). *Laravel 11.x Documentation: Database Transactions, Validation, and HTTP Tests*. https://laravel.com/docs/11.x

Oracle Corporation. (2024). *MySQL 8.0 Reference Manual: InnoDB Locking and Transaction Model*. https://dev.mysql.com/doc/refman/8.0/en/

Presidencia de la República de Colombia. (1970). *Decreto 1260 de 1970: Por el cual se expide el Estatuto del Registro del Estado Civil de las Personas*.
