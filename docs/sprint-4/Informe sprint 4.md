<!-- Portada según Normas APA (7.ª edición) -->

<div align="center">

**Informe Técnico Final — Sprint 4: Pruebas Funcionales, Usabilidad, Corrección de Errores y Despliegue en Producción de MediTurno**

<br><br>

Juan Fernando Bahamón Ramírez  
Centro de la Industria, la Empresa y los Servicios – Regional Huila, Servicio Nacional de Aprendizaje (SENA)  
Tecnólogo en Análisis y Desarrollo de Software — Ficha 3413988  
Instructor: Javier Humberto Pinto Díaz  
6 de diciembre de 2026

</div>

---

## Resumen

El presente informe documenta las actividades de cierre, aseguramiento de la calidad, privacidad de datos y puesta en producción correspondientes al **Sprint 4** del sistema web **MediTurno** (Producto Mínimo Viable para la gestión y programación de citas médicas). Se detallan los resultados de las **pruebas funcionales** automatizadas (28 pruebas y 259 aserciones ejecutadas con PHPUnit sobre `mediturno_test`), el protocolo e instrumento de **pruebas de usabilidad** basado en tareas cronometradas y la escala *System Usability Scale* (SUS), el registro de **corrección de errores** (*bugfixing*) y mejoras de seguridad resueltas —incluyendo compatibilidad dual MySQL 8.0 / PostgreSQL, contraste WCAG 2.1 AA, enmascaramiento de documento y correo, autoedición del paciente y autorización previa obligatoria para ediciones del administrador bajo la Ley 1581 de 2012—, así como la verificación del **despliegue en servidor** en Render (`https://mediturno-lkt7.onrender.com`) utilizando contenedores Docker y PostgreSQL en producción.

*Palabras clave:* Sprint 4, pruebas funcionales, usabilidad, SUS, despliegue en servidor, Docker, PostgreSQL, Render, MediTurno.

---

## 1. Introducción

Concluida la integración funcional de extremo a extremo durante el Sprint 3, el **Sprint 4** tiene como propósito validar que el Producto Mínimo Viable (MVP) opere de manera estable, usable, segura y accesible en un entorno real de producción. Para ello, se ejecutaron cuatro frentes de trabajo complementarios: (a) verificación de pruebas funcionales de negocio y seguridad, (b) evaluación de usabilidad centrada en los tres perfiles institucionales (*Paciente*, *Profesional Médico* y *Administrador*), (c) depuración y corrección de errores detectados en interfaz y persistencia, y (d) despliegue continuo en servidor mediante infraestructura contenerizada en Render.

---

## 2. Pruebas Funcionales

Las pruebas funcionales validaron el cumplimiento de los 26 casos de prueba definidos en el SRS v2.1.0 (`CP-01` a `CP-26`), incorporando las suites `PasswordResetYAvatarTest` (recuperación de contraseña y gestión de avatar) y `PrivacidadYConsentimientoTest` (enmascaramiento de datos, autoedición del paciente, revelación protegida por contraseña y autorización previa de edición administrativa).

**Tabla 1**  
*Resultados de ejecución de pruebas funcionales automatizadas (PHPUnit)*

| Suite de Pruebas | Pruebas | Aserciones / Cobertura | Estado |
| :--- | :---: | :--- | :---: |
| `Unit\ExampleTest` | 1 | Validación base de entorno | Aprobado |
| `Feature\ExampleTest` | 1 | Respuesta HTTP exitosa de la aplicación | Aprobado |
| `Feature\AgendaDisponibilidadTest` | 2 | Calendario hábil y descuento de citas/bloqueos (`CP-06`, `CP-21`) | Aprobado |
| `Feature\CitaTransaccionalTest` | 3 | Reserva `201`, solapamiento `409`, regla 2 h, RBAC (`CP-07`–`CP-12`) | Aprobado |
| `Feature\PlanPruebasMvpTest` | 11 | Flujo integral `CP-01` a `CP-14`, `TI`/`CC`, CRUD y reportes admin | Aprobado |
| `Feature\SeguridadAutenticacionTest` | 5 | Login por perfil, cruce `403`, fuerza bruta `429`, logout (`CP-15`–`CP-19`) | Aprobado |
| `Feature\PasswordResetYAvatarTest` | 2 | Recuperación de contraseña (3 roles) y carga/eliminación de avatar (`CP-22`, `CP-23`) | Aprobado |
| `Feature\PrivacidadYConsentimientoTest` | 3 | Enmascaramiento documento/correo, autoedición paciente con clave y permiso previo admin 48 h (`CP-24`–`CP-26`) | Aprobado |
| **Total** | **28** | **259 aserciones ejecutadas en 8.03 s (0 fallos; avisos de deprecación PHP 8.5 en config PDO MySQL)** | **100 % Aprobado** |

*Nota.* Fuente: Ejecución directa de `php artisan test` sobre `mediturno_test` en MySQL 8.0 (2026).

---

## 3. Pruebas de Usabilidad

Para evaluar la facilidad de aprendizaje, eficiencia y satisfacción visual de **MediTurno**, se estructuró un protocolo de pruebas de usabilidad orientado a usuarios piloto de los tres roles institucionales, complementado con verificación técnica de accesibilidad cromática (WCAG 2.1 AA) y diseño responsivo (`375 px` a escritorio).

**Tabla 2**  
*Protocolo de tareas de prueba de usabilidad y criterios de éxito*

| ID | Perfil | Tarea Evaluada | Métrica Objetivo | Resultado Observado |
| :---: | :--- | :--- | :--- | :--- |
| **US-01** | Todos | Ingresar desde el Gatekeeper y alternar entre Modo Claro y Modo Oscuro | $< 15\text{ s}$, persistencia tras recarga | Cumplido (`localStorage 'mediturno_theme'`) |
| **US-02** | Paciente | Buscar especialidad/médico, elegir fecha en Mini Calendario y reservar cita | $< 3\text{ min}$, 0 errores de fecha pasada | Cumplido (días pasados bloqueados) |
| **US-03** | Paciente | Consultar Mis Citas y reprogramar o cancelar una cita ($\ge 2\text{ h}$) | $< 1\text{ min}$, feedback visual claro | Cumplido (tooltip en $< 2\text{ h}$ y modal reactivo) |
| **US-04** | Médico | Filtrar agenda del día y marcar atención como `completada` o `no_asistio` | $< 30\text{ s}$, bloqueo tras cierre | Cumplido (estado inmutable) |
| **US-05** | Admin | Crear especialidad/horario sin solapamiento y exportar reporte CSV | $< 2\text{ min}$, descarga CSV válida | Cumplido (alerta `409` en traslapes) |
| **US-06** | Paciente | Actualizar datos en Mi Perfil, revelar documento con contraseña y responder permiso en campana | $< 45\text{ s}$, flujo limpio sin pestañas extra | Cumplido (enmascaramiento consistente y botones en campana) |
| **US-07** | Admin | Solicitar permiso previo al pulsar Editar sobre un usuario y guardar tras aprobación | $< 1\text{ min}$, bloqueo claro si rechaza | Cumplido (modal previo `403`, uso único y re-solicitud en rechazo) |

*Nota.* Fuente: Elaboración propia con base en los criterios de usabilidad `RNF-02`, `RNF-08`, `RNF-11` y `RNF-12` del SRS v2.1.0 (2026).

### 3.1. Instrumento de Evaluación (Escala SUS — *System Usability Scale*)

Para el registro formal con usuarios piloto durante la validación, se aplica el cuestionario estándar de 10 ítems en escala Likert (1 = *Totalmente en desacuerdo* a 5 = *Totalmente de acuerdo*), considerando óptimo un puntaje compuesto $\ge 68$ puntos:

1. Creo que me gustaría utilizar MediTurno con frecuencia.
2. Encontré el sistema innecesariamente complejo. *(ítem inverso)*
3. Pensé que el sistema era fácil de usar.
4. Creo que necesitaría el apoyo de soporte técnico para poder usar el sistema. *(ítem inverso)*
5. Encontré que las diversas funciones del sistema estaban bien integradas.
6. Pensé que había demasiada inconsistencia en el sistema. *(ítem inverso)*
7. Imagino que la mayoría de las personas aprenderían a usar este sistema muy rápidamente.
8. Encontré el sistema muy incómodo de usar. *(ítem inverso)*
9. Me sentí muy seguro al utilizar el sistema.
10. Necesité aprender muchas cosas antes de poder empezar a usar el sistema. *(ítem inverso)*

---

## 4. Registro de Corrección de Errores (*Bugfixing*)

Durante las iteraciones de estabilización previas al despliegue final se identificaron y corrigieron los siguientes defectos:

**Tabla 3**  
*Bitácora de errores detectados y corregidos en el Sprint 4*

| ID | Módulo / Archivo | Descripción del Error | Solución Aplicada |
| :---: | :--- | :--- | :--- |
| **BUG-01** | `frontend/src/data/mockData.js` y `ReservarCitaPage.jsx` | Permanecía una importación residual de `getNextBusinessDateISO` desde datos simulados. | Se extrajo la utilidad pura a `frontend/src/utils/dateUtils.js` y se eliminó `mockData.js`. |
| **BUG-02** | `frontend/src/services/api.js` y `LoginPage.jsx` | El manejo del error `429` dependía únicamente del texto del mensaje y no leía la cabecera HTTP `Retry-After`. | Se capturó `Retry-After` en `ApiError` para sincronizar el temporizador de bloqueo. |
| **BUG-03** | `index.css`, `DashboardLayout.jsx`, `Footer.jsx`, `EmptyState.jsx`, `LoginPage.jsx` | Contrastes bajos y clases residuales en modo oscuro/claro en inputs, sub-barra, pie de página y badge del Gatekeeper. | Se unificó la paleta **Azul Clínico Dual** y la jerarquía tipográfica **Plus Jakarta Sans + Inter**. |
| **BUG-04** | Migraciones y consultas Laravel (`pgsql` vs `mysql`) | Riesgo de incompatibilidad de columnas `ENUM` y proxy HTTPS en despliegue PostgreSQL/Render. | Se validó `2026_11_13_084738_update_user_roles_add_perfiles.php` con soporte explícito `pgsql`, `trustProxies(at: '*')` y consultas booleanas `true`/`false`. |
| **BUG-05** | `backend/public/storage` | Enlace simbólico faltante para servir avatares subidos por los usuarios. | Se ejecutó `php artisan storage:link` en local y se incluyó en el `Dockerfile` de producción. |
| **BUG-06** | `LoginPage.jsx` | El acceso mostraba selector manual de perfil y acordeón de entorno demo innecesarios en producción. | Se simplificó el inicio de sesión para autenticar directamente por correo y contraseña con redirección automática según rol. |
| **BUG-07** | `ReservarCitaPage.jsx` y `Navbar.jsx` | Permanecían la casilla de simulación de error `409` y el cambio rápido de perfil demo en la barra superior. | Se removieron ambos controles de prueba; el error `409` solo se muestra ante colisiones reales y el cambio de cuenta exige cerrar sesión. |
| **BUG-08** | `backend/app/Models/Cita.php` | `toFrontendArray()` no incluía `fecha`, `hora_inicio`, `hora_fin`, `codigo_cita` ni `paciente_avatar`, dejando vacía la Agenda Clínica del médico. | Se añadieron esos campos formateados en zona horaria `America/Bogota`, reflejando inmediatamente las citas en las vistas Día, Semana y Mes. |
| **BUG-09** | `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `AuthController.php` y `render.yaml` | Doble `JSON.stringify()` en cliente, parámetro `email` no leído en el reset, falta de `APP_URL` en Render y error `500` al intentar SMTP en plan gratuito. | Se corrigió el envío JSON y lectura de `email`, se definió `APP_URL` en `render.yaml` y se añadió manejo `try/catch` con generación de enlace directo cuando `MAIL_MAILER=log` o falla SMTP. |
| **BUG-10** | `AgendaMedicoPage.jsx` | Los campos **Buscar paciente** y **Estado** filtraban únicamente las citas del día seleccionado en el calendario en lugar de consultar toda la agenda del médico. | Se aplicaron ambos filtros de forma global sobre la agenda del profesional para localizar cualquier cita programada o histórica independientemente del día activo. |
| **BUG-11** | `DocumentMasker`, `ProfileController`, `SolicitudCambioController`, `CatalogoController`, `MiPerfilPage.jsx`, `Navbar.jsx`, `DashboardAdminPage.jsx` | Exposición de documento/correo completos en listados o API, posible edición directa de perfiles de terceros por el administrador sin consentimiento previo y falta de trazabilidad de cambios personales. | Se implementó enmascaramiento parcial consistente (`CC 10****456`, `ju******ez@gmail.com`) en API/CSV sin alterar la BD, perfil del paciente con documento inmutable y revelación protegida por contraseña, notificaciones de autorización en la campana y bloqueo previo (`403` + `POST /api/admin/permisos-edicion`) de un solo uso con auditoría en `auditoria_datos_personales`. |

*Nota.* Fuente: Control de cambios registrado en la rama `DEV` del repositorio GitHub `JFBR9090/MediTurno` (2026).

---

## 5. Despliegue en Servidor de Producción

El sistema se encuentra desplegado y operativo en la nube mediante **Render** (`https://mediturno-lkt7.onrender.com`), construido a partir del `Dockerfile` y el manifiesto `render.yaml` conectados directamente a la rama `DEV`:

- **Motor de ejecución:** Contenedor Docker con PHP 8.2 CLI (`pdo_pgsql`, `pdo_mysql`, `gd`, `zip`, `mbstring`), ejecutando `docker/start.sh` para limpiar cachés, correr migraciones (`php artisan migrate --force`, incluidas las tablas `solicitudes_cambio_perfil` y `auditoria_datos_personales`) y sembrar datos iniciales automáticamente si la base está vacía, sirviendo el compilado actualizado de Vite desde `backend/public/assets/`.
- **Base de datos en producción:** PostgreSQL administrado en Render (`mediturno-db`).
- **Verificación en vivo del servidor:**
  - `GET https://mediturno-lkt7.onrender.com/api/health` → `{"status":"UP","database":{"driver":"pgsql","status":"CONNECTED","latencyMs":1.26}}`
  - `GET https://mediturno-lkt7.onrender.com/api/especialidades` → `200 OK` con catálogo médico sembrado correctamente en PostgreSQL.

---

## Referencias

Congreso de Colombia. (2012). *Ley Estatutaria 1581 de 2012: Por la cual se dictan disposiciones generales para la protección de datos personales*. Diario Oficial No. 48.587.

Brooke, J. (1996). SUS: A 'quick and dirty' usability scale. En P. W. Jordan, B. Thomas, B. A. Weerdmeester y A. L. McClelland (Eds.), *Usability evaluation in industry* (pp. 189–194). Taylor & Francis.

Laravel LLC. (2024). *Laravel 11.x Documentation: Database Transactions, Validation, and HTTP Tests*. https://laravel.com/docs/11.x

Render Services, Inc. (2024). *Render Blueprints and Docker Deployment Documentation*. https://docs.render.com/

W3C. (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*. https://www.w3.org/TR/WCAG21/
