# ESPECIFICACIÓN DE REQUISITOS DE SOFTWARE (SRS)

**PROYECTO:** MEDITURNO - SISTEMA DE GESTIÓN Y PROGRAMACIÓN DE CITAS MÉDICAS  
**CENTRO DE LA INDUSTRIA, LA EMPRESA Y LOS SERVICIOS – REGIONAL HUILA**  
**TECNÓLOGO EN ANÁLISIS Y DESARROLLO DE SOFTWARE**  
**FICHA:** 3413988  
**APRENDIZ:** JUAN FERNANDO BAHAMÓN RAMÍREZ  
**INSTRUCTOR:** JAVIER HUMBERTO PINTO DIAZ  
**NEIVA, HUILA**  
**11 de noviembre de 2026**

---

## Control de Versiones del Documento

| Versión | Fecha | Autor | Descripción del Cambio | Rama / Commit |
| :---: | :---: | :--- | :--- | :---: |
| **v1.0.0** | 11/11/2026 | Juan Fernando Bahamón Ramírez | Versión inicial completa del SRS de **MediTurno**, alineada con el boceto funcional del sitio web en Laravel 11, MySQL 8.0, React 18 y Tailwind CSS (módulos de Autenticación RBAC, Pacientes, Profesionales, Especialidades, Agendas/Calendarios, Citas transaccionales, Reprogramación, Cancelación, Reportes CSV y Plan de Pruebas CP-01 a CP-14). | `main` |
| **v1.0.1** | 11/11/2026 | Juan Fernando Bahamón Ramírez | Actualización del nombre del instructor evaluador en portada y sección 1.6 (Javier Humberto Pinto Díaz). | `main` |
| **v1.1.0** | 13/11/2026 | Juan Fernando Bahamón Ramírez | Implementación de pantalla Gatekeeper inicial obligatoria (aislamiento total sin sesión previa), validación de perfil en login, mitigación de fuerza bruta con Rate Limiting (bloqueo temporal a 5 intentos fallidos, HTTP 429 con `Retry-After`), control de acceso estricto tanto en backend (`EnsureUserHasRole`) como en frontend (`ProtectedRoute`), y suite automatizada de pruebas de seguridad (`SeguridadAutenticacionTest`). | `DEV` |
| **v1.2.0** | 13/11/2026 | Juan Fernando Bahamón Ramírez | Simplificación y consolidación de la arquitectura de perfiles a la tríada estándar del MVP: **Administrador**, **Profesionales Médicos** y **Pacientes**. Eliminación de los roles auxiliares de 'agendas' y 'citas' en favor del panel administrativo integral (`/admin/dashboard`). Actualización de la pantalla Gatekeeper con selector de 3 perfiles institucionales y actualización de la suite de pruebas automatizadas. | `DEV` |
| **v1.3.0** | 18/11/2026 | Juan Fernando Bahamón Ramírez | Incorporación de **Modo Oscuro Universal persistente (Seed Dark)** para los tres roles institucionales (Paciente, Profesional Médico, Administrador) con retención en `localStorage`, garantizando accesibilidad y ergonomía visual en entornos clínicos; e implementación del **Mini Calendario Desplegable interactivo** en el flujo de reserva de citas (Paso 3 de selección de fecha hábil), con navegación intermensual, bloqueo de fechas pasadas y enlace dinámico a la disponibilidad de franjas en MySQL. | `DEV` |
| **v1.4.0** | 01/12/2026 | Juan Fernando Bahamón Ramírez | Migración a paleta **Azul Clínico Dual** (Light/Dark) y tipografía **Plus Jakarta Sans / Inter**; incorporación de **Pantalla de Bienvenida Cinematográfica** (`WelcomeOverlay.jsx`) sobre la interfaz real de acceso desenfocada con transición fluida y control por `sessionStorage`; implementación de **Recuperación de Contraseña** (`forgot-password` / `reset-password` con token de un solo uso de 60 min) y **Foto de Perfil** (`avatar_path`, `ProfileController`, `UserAvatar`, `ModalPerfilAvatar`) para todos los perfiles (Paciente, Profesional y Administrador). | `DEV` |
| **v2.0.0** | 03/12/2026 | Juan Fernando Bahamón Ramírez | **Versión Final de Producción (MediTurno 2.0 — Sprint 4):** Rediseño UX/UI SaaS con paleta **Azul Clínico Dual** (`#F8FAFC` / `#0B1120` / `#0284C7` / `#38BDF8`) y tipografía **Plus Jakarta Sans / Inter**; `WelcomeOverlay.jsx` interactivo; **Login limpio** directo por correo y contraseña con redirección automática por rol (eliminación de selector de perfiles y entorno demo en UI); manejo natural de colisiones `409 Conflict` sin controles de simulación en UI; recuperación de contraseña con fallback seguro sin SMTP; foto de perfil/avatar; sincronización completa de `AgendaMedicoPage.jsx` (`fecha`, `hora_inicio`, `hora_fin`, `codigo_cita`) y **despliegue en producción en Render** con Docker y PostgreSQL (`https://mediturno-lkt7.onrender.com`). | `DEV` |
| **v2.1.0** | 06/12/2026 | Juan Fernando Bahamón Ramírez | **Protección de Datos Personales y Autorización Previa de Edición (Ley 1581 de 2012):** Enmascaramiento parcial consistente del número de documento (`CC 10****456`) y del correo electrónico (`ju******ez@gmail.com`) mediante `DocumentMasker` en respuestas API, listados, detalles y exportaciones CSV sin alterar la BD; sección de **Autoedición del Paciente** (`/paciente/perfil`, accesible desde el menú de perfil) con documento inmutable y revelación protegida mediante contraseña (`POST /api/profile/revelar-documento`); flujo de **Autorización Previa y Consentimiento Explícito** para el Administrador (`POST /api/admin/permisos-edicion`, bloqueo `403` previo a editar hasta aprobación en campana de notificaciones `Navbar.jsx`, vigencia 48 h, habilitación directa inmediata de edición de un solo uso al aceptar y obligación de solicitar nuevo permiso si rechaza); filtros globales de paciente y estado en `AgendaMedicoPage.jsx`; y trazabilidad completa en `auditoria_datos_personales` (`PrivacidadYConsentimientoTest`). | `DEV` |

---

## Contenido

1. [Introducción](#1-introducción)
   - 1.1. [Planteamiento del problema](#11-planteamiento-del-problema)
   - 1.2. [Propósito](#12-propósito)
   - 1.3. [Justificación](#13-justificación)
   - 1.3.1. [Vigilancia tecnológica y referentes de mercado](#131-vigilancia-tecnológica-y-referentes-de-mercado)
   - 1.3.2. [Justificación de mejoras de experiencia de usuario, accesibilidad y agendamiento (v1.3.0)](#132-justificación-de-mejoras-de-experiencia-de-usuario-accesibilidad-y-agendamiento-v130)
   - 1.4. [Objetivo general](#14-objetivo-general)
   - 1.4.1. [Objetivos específicos](#141-objetivos-específicos)
   - 1.5. [Alcances](#15-alcances)
   - 1.6. [Personal Involucrado](#16-personal-involucrado)
   - 1.6.1. [Roles y responsabilidades del equipo](#161-roles-y-responsabilidades-del-equipo)
   - 1.7. [Definiciones, acrónimos y abreviaturas](#17-definiciones-acrónimos-y-abreviaturas)
   - 1.8. [Referencias](#18-referencias)
   - 1.9. [Resumen](#19-resumen)
2. [Descripción general](#2-descripción-general)
   - 2.1. [Perspectiva del producto](#21-perspectiva-del-producto)
   - 2.2. [Características de los usuarios](#22-características-de-los-usuarios)
   - 2.3. [Restricciones](#23-restricciones)
   - 2.4. [Suposiciones y dependencias](#24-suposiciones-y-dependencias)
3. [Requisitos específicos](#3-requisitos-específicos)
   - 3.1. [Requisitos comunes de las interfaces](#31-requisitos-comunes-de-las-interfaces)
   - 3.2. [Historias de Usuario (HU-01 a HU-27)](#32-historias-de-usuario)
   - 3.2.1. [Diagramas de Casos de Uso (CU-01 a CU-27)](#321-diagramas-de-casos-de-uso)
   - 3.3. [Requerimientos Funcionales (RF1 a RF27)](#33-requerimientos-funcionales)
   - 3.4. [Requerimientos no Funcionales (RNF-01 a RNF-12)](#34-requerimientos-no-funcionales)
4. [Plan de Pruebas y Matriz de Trazabilidad](#4-plan-de-pruebas-y-matriz-de-trazabilidad)

---

## 1. Introducción

El presente documento contiene la Especificación de Requisitos de Software (SRS) del proyecto **MediTurno**, un sistema web integral de gestión y programación de citas médicas orientado a apoyar la administración de pacientes, profesionales de la salud, especialidades médicas, agendas de disponibilidad y citas en pequeños consultorios y centros médicos. El documento tiene como propósito describir de forma clara, verificable y trazable las funcionalidades, reglas de negocio, restricciones y atributos de calidad que deberá cumplir el sistema, sirviendo como base formal para el diseño, el desarrollo, las pruebas y la validación del producto por parte del aprendiz, el instructor y los interesados del proyecto.

La solución contempla la centralización de procesos como el registro y autenticación segura de usuarios por rol, la consulta pública del directorio médico y especialidades, el cálculo dinámico de calendarios y franjas horarias disponibles, la reserva atómica de citas protegida contra duplicidades, la cancelación y reprogramación bajo reglas de tiempo mínimo, el seguimiento diario de la agenda médica, la generación de reportes administrativos y la emisión de notificaciones internas y confirmación dinámica hacia WhatsApp Web. El planteamiento detallado de la problemática que motiva este proyecto se desarrolla en la sección 1.1.

### 1.1. Planteamiento del problema

En muchos consultorios médicos, centros de atención ambulatoria y pequeñas instituciones prestadoras de servicios de salud en Colombia, la programación y administración de citas médicas todavía se realiza mediante canales no estructurados como llamadas telefónicas, mensajes de WhatsApp, agendas físicas en papel o registros manuales en hojas de cálculo.

Esta situación operativa genera múltiples inconvenientes tanto para los pacientes como para el personal administrativo y médico:
- **Dificultad para consultar disponibilidad:** Los pacientes no pueden verificar en tiempo real qué horarios o especialistas se encuentran libres sin comunicarse telefónicamente o esperar respuesta por mensajería.
- **Duplicidad y solapamiento de citas:** El registro manual en agendas físicas o archivos dispersos propicia que dos pacientes queden agendados en la misma franja horaria con el mismo profesional.
- **Pérdida o inconsistencia de información:** Los datos de contacto, documento de identidad y motivo de consulta pueden quedar incompletos o extraviarse entre conversaciones de chat y planillas sueltas.
- **Demoras en la asignación, cancelación y reprogramación:** Cualquier cambio de horario requiere intervención manual del personal de recepción, lo que ralentiza la liberación de turnos cancelados y provoca horarios muertos.
- **Falta de trazabilidad y seguimiento de estado:** Resulta complejo auditar quién canceló, reprogramó o atendió una cita, así como controlar inasistencias (`no_asistio`) o atenciones cerradas (`completada`).
- **Ausencia de reportes administrativos:** El centro médico carece de indicadores consolidados por fechas, especialistas o estados de cita para apoyar la toma de decisiones operativas.

A partir de esta situación se plantea la siguiente pregunta problema: **¿cómo diseñar e implementar una aplicación web que permita a MediTurno centralizar la administración de pacientes, profesionales médicos, especialidades y agendas de atención, facilitando la programación, consulta, cancelación, reprogramación y seguimiento de citas médicas sin duplicidades y bajo control de acceso por roles?**

### 1.2. Propósito

El presente documento SRS tiene como propósito especificar de manera clara, verificable y trazable los requisitos funcionales y no funcionales del **Sistema Web de Gestión y Programación de Citas Médicas MediTurno**. Su finalidad es servir como referencia oficial común entre el aprendiz desarrollador, el instructor evaluador y los usuarios piloto durante las fases de análisis, diseño, construcción, pruebas de calidad y sustentación, reduciendo ambigüedades y manteniendo sincronizado el alcance del sistema con cada nueva versión del sitio web.

El software permitirá modernizar la gestión administrativa de citas médicas mediante una plataforma web responsiva bajo arquitectura cliente-servidor (**Laravel 11 + MySQL 8.0** en el servidor y **React 18 + Tailwind CSS** en el cliente), integrando catálogo de especialidades, directorio de profesionales, motor de cálculo de calendarios y franjas disponibles, reserva transaccional anti-solapamiento, autogestión de cancelaciones/reprogramaciones, agenda clínica diaria del profesional, bandeja de notificaciones y reportes administrativos. El cálculo de calendarios y disponibilidad se realiza mediante reglas determinísticas sobre jornadas semanales, bloqueos y citas activas —no mediante modelos clínicos ni diagnóstico médico automatizado—, en coherencia con el alcance definido en la sección 1.5.

### 1.3. Justificación

El proyecto se justifica en la necesidad de dotar a pequeños consultorios y centros de salud de una herramienta tecnológica accesible, segura y organizada que elimine los cuellos de botella del agendamiento manual. La digitalización de los servicios de atención al ciudadano y al paciente permite reducir tiempos de espera, disminuir el ausentismo mediante confirmaciones claras y aprovechar al máximo la capacidad instalada de cada profesional de la salud.

Según el Departamento Administrativo Nacional de Estadística (**DANE**, 2023), la cobertura de acceso a internet en hogares colombianos supera el 70%, y el uso de servicios digitales desde teléfonos inteligentes continúa en ascenso año tras año. Asimismo, los lineamientos nacionales de transformación digital del Ministerio de Tecnologías de la Información y las Comunicaciones (**MinTIC**) y la **Ley 1581 de 2012** sobre protección de datos personales establecen la importancia de gestionar la información sensible de los ciudadanos mediante sistemas seguros, con control de acceso y trazabilidad.

En el plano formativo (SENA — Tecnólogo en Análisis y Desarrollo de Software, Ficha 3413988), **MediTurno** permite aplicar de forma integrada competencias clave de análisis de requerimientos, modelado relacional en MySQL, desarrollo backend con Laravel bajo arquitectura MVC y API REST, diseño de interfaces responsivas centradas en el usuario, seguridad de sesiones con cookies `HttpOnly`, pruebas automatizadas con PHPUnit y control de versiones en GitHub con flujo por ramas (`main`, `QA`, `DEV`).

#### 1.3.1 Vigilancia tecnológica y referentes de mercado

Como parte del análisis previo al diseño del sistema, se realizó una revisión comparativa de referentes utilizados actualmente para la gestión de citas médicas y agendas:

| Referente | Tipo de solución | Aporte identificado | Limitación observada |
| :--- | :--- | :--- | :--- |
| **Agendas en papel / WhatsApp / Excel** | Gestión manual tradicional | Costo cero de entrada y comunicación directa conocida | Alta tasa de solapamientos, sin validación de 2 horas, sin auditoría ni reportes |
| **Directorios médicos comerciales (ej. Doctoralia)** | Marketplace multi-clínica de terceros | Visibilidad en buscadores y recordatorios básicos | Costos de suscripción elevados, dependencia de terceros y baja personalización administrativa |
| **Software clínico hospitalario (HIS/ERP)** | Suite integral de salud empresarial | Cobertura de historia clínica, facturación y RIPS | Complejidad excesiva y costos inviables para consultorios pequeños en etapa MVP |
| **Formularios web genéricos (Google Forms / Calendly)** | Agendamiento genérico por enlace | Facilidad para recolectar solicitudes de horario | No integran roles (Paciente/Médico/Admin), tarjetas profesionales, especialidades ni reglas de negocio médicas |

De esta comparación se concluye que ninguna de las alternativas gratuitas o genéricas analizadas integra en una sola solución ligera: directorio verificado con tarjeta profesional, cálculo de franjas por especialidad, bloqueo transaccional en MySQL contra reservas simultáneas, regla de anticipación de 2 horas, agenda diaria inmutable del médico y reportes administrativos por rol. Esto sustenta la pertinencia de construir **MediTurno**.

#### 1.3.2. Justificación de mejoras de experiencia de usuario, accesibilidad y agendamiento (v1.3.0)

En la evolución del sistema a la versión **v1.3.0**, se identificaron dos oportunidades críticas de optimización centradas en la experiencia de usuario (UX), la accesibilidad visual y la eficiencia del agendamiento clínico:

1. **Justificación del Modo Oscuro Universal (Seed Dark Theme):**
   - **Ergonomía visual y fatiga ocular en el sector salud:** En consultorios médicos, salas de recepción y áreas administrativas con turnos extensos o guardias nocturnas, los profesionales de la salud y el personal administrativo permanecen horas prolongadas frente a pantallas monitoreando agendas y pacientes. La emisión continua de luz de fondo blanca con alta luminancia genera astenopía (fatiga visual digital), cefalea y deslumbramiento. Un tema oscuro con luminancia reducida disminuye drásticamente el estrés ocular y favorece la concentración continuada.
   - **Comodidad para el paciente en horarios no convencionales:** Los pacientes suelen gestionar o consultar sus citas médicas en horas de la noche o en las primeras horas de la mañana desde dispositivos móviles en ambientes con luz tenue. El modo oscuro reduce el impacto lumínico brusco y ahorra batería en pantallas OLED y AMOLED.
   - **Armonía cromática y cumplimiento de accesibilidad (WCAG 2.1 AA):** La implementación respeta la identidad de marca botánica Seed, trasladando los fondos claros a tonos de bosque profundo (`#0d170a`, `#162812`, `#284520`) con acentos lima (`#d3fa99`) y textos en blanco suave (`#fcfcf7`), asegurando un ratio de contraste superior a 4.5:1 en textos, botones, formularios, tablas y distintivos de estado de cita.
   - **Persistencia sin fricción:** La elección del usuario se almacena en el cliente mediante `localStorage ('mediturno_theme')` y se sincroniza con las preferencias del sistema operativo (`prefers-color-scheme`), recordando el estado en visitas posteriores sin requerir autenticaciones adicionales.

2. **Justificación del Mini Calendario Desplegable en la Sección de Paciente:**
   - **Superación del límite de proyección lineal (carrusel de 10 días):** El carrusel horizontal de accesos rápidos es conveniente para agendamientos inmediatos (dentro de los primeros días hábiles), pero resulta insuficiente y rígido para pacientes que requieren programar citas de control postoperatorio a mediano plazo (ej. a 2, 3 o 4 semanas), coordinar según sus días libres o seleccionar un día médico específico.
   - **Prevención proactiva de errores y citas anacrónicas:** El mini calendario emergente desactiva automáticamente todas las fechas anteriores al día actual (`cursor-not-allowed` y estilo atenuado), guiando al paciente de manera inequívoca y previniendo selecciones erróneas en fechas pasadas.
   - **Minimización de carga cognitiva y sincronización en tiempo real:** El paciente visualiza el mes completo con su distribución habitual (Lunes a Domingo), navega ágilmente entre meses con botones intuitivos (`ChevronLeft` / `ChevronRight`), salta a "Hoy" en un clic y, al seleccionar una fecha, el sistema actualiza automáticamente el campo del formulario y dispara la consulta atómica de franjas horarias libres en MySQL sin recargar la página.

### 1.4. Objetivo general

Diseñar e implementar una aplicación web denominada **MediTurno** bajo arquitectura cliente-servidor (Laravel + MySQL), que centralice la administración de pacientes, profesionales de la salud, especialidades y agendas de disponibilidad, facilitando la reserva, consulta, cancelación, reprogramación y seguimiento de citas médicas sin duplicidades y con reportes administrativos para el centro de salud.

#### 1.4.1. Objetivos específicos

1. Analizar los requerimientos funcionales, no funcionales y reglas de negocio necesarios para el agendamiento médico sin conflictos.
2. Diseñar una base de datos relacional normalizada en MySQL que almacene usuarios, pacientes, profesionales, especialidades, horarios, bloqueos, citas, historial de auditoría y notificaciones.
3. Implementar un módulo de autenticación segura y control de acceso basado en roles (RBAC) para **Administrador**, **Profesional Médico** y **Paciente**.
4. Desarrollar los módulos administrativos de gestión de **Pacientes**, **Profesionales**, **Especialidades** y **Horarios de Atención** evitando franjas superpuestas.
5. Construir un motor de generación de calendarios y cálculo dinámico de disponibilidad que descuente turnos pasados, bloqueos y citas activas.
6. Implementar el flujo transaccional de reserva, cancelación (con regla mínima de 2 horas) y reprogramación de citas, garantizando integridad ante concurrencia (`409 Conflict`).
7. Desarrollar la agenda diaria e historial del profesional médico con actualización de estados (`completada`, `no_asistio`) y trazabilidad permanente.
8. Implementar un panel administrativo con indicadores clave, reportes filtrables y exportación de datos en formato CSV.
9. Integrar un modo oscuro universal persistente y un mini calendario desplegable adaptativo para elevar la ergonomía visual y la precisión del agendamiento médico.
10. Ejecutar pruebas funcionales, de integración y seguridad automatizadas con PHPUnit sobre MySQL (`CP-01` a `CP-21`) para validar el cumplimiento integral del sistema.

### 1.5. Alcances

Con el fin de garantizar claridad frente a las funcionalidades incluidas en el MVP y evitar contradicciones con los requisitos detallados, el alcance de **MediTurno** se clasifica en tres niveles:

#### Incluye (versión actual MVP v2.0.0)
- **Portada de Bienvenida y Resumen Interactivo (`WelcomeOverlay.jsx`):** Pantalla inicial con fondo sólido limpio (`#F7F9FA` / `#0B1620`), barra superior fija, explicación clara de qué es **MediTurno**, carrusel interactivo de módulos destacados, selector *"Un vistazo por dentro"* para los tres perfiles y botón **"Ingresar al sistema"** (superior, hero e inferior) con transición fluida hacia el login real y persistencia por sesión en `sessionStorage`.
- Pantalla inicial de acceso seguro (`/` y `/login`) directo por correo y contraseña con redirección automática al panel según rol (`paciente`, `medico`, `administrador`), protección activa contra fuerza bruta (bloqueo temporal con HTTP `429 Too Many Requests` tras 5 intentos fallidos) y cambio de cuenta mediante cierre de sesión obligatorio.
- **Recuperación y restablecimiento de contraseña** (`/recuperar-password` y `/restablecer-password`) aplicable a todos los perfiles (Paciente, Profesional y Administrador), mediante token seguro de un solo uso con caducidad de 60 minutos (`password_reset_tokens`) y notificación por correo (`ResetPasswordMediTurno`).
- **Autoedición de datos personales del paciente, documento inmutable y enmascaramiento:** Sección `/paciente/perfil` (`MiPerfilPage.jsx`, accesible desde el menú del avatar) para consultar y editar datos personales con validación (incluyendo regla Decreto 1260 de 1970) y trazabilidad en `auditoria_datos_personales`. Tanto el documento (`CC 10****456`) como el correo electrónico (`ju******ez@gmail.com`) se censuran parcialmente vía `DocumentMasker` en todas las vistas, listados, detalles, exportaciones CSV y respuestas API; el número de documento es inmutable y su visualización completa requiere confirmar la contraseña de la cuenta (`POST /api/profile/revelar-documento`).
- **Autorización previa y consentimiento en campana para cambios del administrador:** Únicamente el Administrador puede solicitar modificaciones externas sobre datos personales de pacientes o profesionales. Antes de abrir el formulario de edición (`DashboardAdminPage.jsx`) o ejecutar `PUT /api/pacientes/{id}` / `PUT /api/medicos/{id}` (protegido con HTTP `403` si no existe autorización vigente), el Administrador debe solicitar permiso (`POST /api/admin/permisos-edicion`, vigencia 48 h); la notificación llega a la campana (`Navbar.jsx`) del titular, quien al **Aceptar** habilita de inmediato la edición de un solo uso (`aprobada` → `utilizada`), y si **Rechaza** obliga al Administrador a solicitar un nuevo permiso, registrando toda la trazabilidad en `auditoria_datos_personales`.
- **Foto de perfil personalizada** para todos los roles (Paciente, Profesional y Administrador) mediante `POST/DELETE /api/profile/avatar` (`ProfileController`), validando formato (`JPG`, `PNG`, `WEBP`) y tamaño máximo (`2 MB`), con persistencia en `users.avatar_path` / `storage/app/public/avatars` y avatar de respaldo con iniciales (`UserAvatar.jsx`, `ModalPerfilAvatar.jsx`).
- Soporte de **Modo Oscuro Universal persistente (Azul Clínico Dual)** para todos los perfiles de usuario mediante conmutador en cabecera con retención en `localStorage` y preservación de contraste WCAG 2.1 AA en todas las vistas del sistema.
- Registro autónomo de pacientes (`/registro`) con validación de documento y correo único bajo la Ley 1581 de 2012.
- Catálogo de especialidades médicas y directorio de profesionales disponible en el flujo autenticado de reserva de citas y en el panel administrativo.
- Gestión administrativa de especialidades médicas (crear, editar, activar/desactivar).
- Gestión administrativa de profesionales médicos (registrar, asociar especialidad, activar/desactivar) y configuración de horarios semanales sin superposición.
- Gestión administrativa de pacientes (registrar y listar con conteo de citas).
- Generación dinámica de calendarios hábiles y consulta de franjas horarias libres vs. ocupadas/bloqueadas.
- **Mini Calendario Desplegable interactivo** en el flujo de reserva de citas del paciente (`SelectorSlots.jsx`), con navegación mensual, bloqueo de fechas pasadas, selección de día exacto y sincronización reactiva con las franjas horarias de MySQL.
- Reserva atómica de citas con código único (`MT-YYYYMM-XXXX`), prevención de duplicidades (`409 Conflict`) y voucher de confirmación con enlace dinámico a WhatsApp Web.
- Consulta de citas del paciente (programadas e historial), cancelación y reprogramación con validación estricta de mínimo 2 horas de anticipación.
- Agenda médica diaria e historial del profesional con transición a estados finales (`completada`, `no_asistio`) e inmutabilidad.
- Trazabilidad de cambios en `historial_citas` y bandeja interna de notificaciones (`notificaciones`).
- Dashboard administrativo con métricas globales, reportes filtrables (fecha, profesional, estado) y exportación CSV.

#### Opcional (sujeto a iteraciones posteriores Fase 2)
- Envío automático de correos electrónicos transaccionales por SMTP en producción y recordatorios programados de citas.
- Exportación de reportes en formato PDF nativo y Excel (`.xlsx`).
- Bloqueos de agenda (descansos, vacaciones, incapacidades) gestionables directamente desde la interfaz del médico.

#### No incluye (mejoras futuras / fuera de alcance clínico)
- Historias clínicas electrónicas (HCE), diagnósticos médicos o prescripción electrónica de medicamentos.
- Telemedicina o videoconsultas en tiempo real (WebRTC).
- Integración con sistemas hospitalarios externos, RIPS o plataformas de EPS.
- Pasarelas de pago electrónico automatizadas ni facturación electrónica DIAN.
- Aplicación móvil nativa para iOS o Android.
- Inteligencia artificial para diagnóstico o recomendaciones clínicas médicas.

> **Nota importante:** *MediTurno es un sistema administrativo de gestión y programación de citas médicas; no constituye una herramienta de diagnóstico ni de atención clínica.*

### 1.6. Personal Involucrado

| Nombre | Juan Fernando Bahamón Ramírez |
| :--- | :--- |
| **Rol** | Líder de proyecto y Desarrollador Full Stack |
| **Categoría profesional** | Aprendiz del Tecnólogo en Análisis y Desarrollo de Software (Ficha 3413988) |
| **Responsabilidad** | Análisis de requerimientos, diseño de base de datos MySQL, implementación del backend en Laravel, integración del frontend, ejecución de pruebas y documentación técnica SRS. |
| **Información de contacto** | JFBR34880458@soy.sena.edu.co |

| Nombre | Javier Humberto Pinto Díaz |
| :--- | :--- |
| **Rol** | Instructor / Evaluador Técnico |
| **Categoría profesional** | Instructor SENA — Centro de la Industria, la Empresa y los Servicios (Regional Huila) |
| **Responsabilidad** | Seguimiento metodológico, revisión de entregables, validación de criterios técnicos de Laravel/MySQL y evaluación final del proyecto. |

#### 1.6.1. Roles y responsabilidades del equipo

| Rol | Responsabilidad |
| :--- | :--- |
| **Product Owner** | Definir requerimientos del negocio, reglas de agendamiento y prioridades del MVP |
| **Administrador del sistema** | Validar procesos operativos, catálogos, horarios y reportes |
| **Desarrollador Backend** | Implementar modelos Eloquent, servicios de disponibilidad, transacciones y API REST en Laravel |
| **Desarrollador Frontend** | Implementar interfaces responsivas, formularios con validación y experiencia de usuario |
| **Diseñador UX/UI** | Definir paleta 60-30-10, identidad visual, flujos de reserva y estados de interfaz |
| **QA Tester** | Diseñar y ejecutar casos de prueba (`CP-01` a `CP-19`) en PHPUnit y pruebas manuales |

### 1.7. Definiciones, acrónimos y abreviaturas

#### 1.7.1. Definiciones

- **Sistema de gestión de citas médicas:** Aplicación web que centraliza el registro de pacientes, profesionales, horarios de atención y programación ordenada de turnos médicos.
- **Cita médica:** Reserva confirmada entre un paciente y un profesional de la salud en una especialidad, fecha y franja horaria determinada.
- **Slot / Franja horaria:** Intervalo discreto de tiempo (por ejemplo, 30 minutos) calculado dentro de la jornada laboral de un profesional para asignar una cita.
- **Agenda médica:** Conjunto de jornadas semanales configuradas para un profesional, junto con sus bloqueos y citas programadas.
- **Bloqueo de horario:** Excepción temporal en la agenda de un profesional (descanso, vacaciones, incapacidad o actividad administrativa) que inhabilita la reserva de citas en ese lapso.
- **Código de reserva:** Identificador alfanumérico único generado al confirmar una cita (formato `MT-YYYYMM-XXXX`).
- **Voucher de confirmación:** Comprobante visual emitido tras completar una reserva exitosa, con los detalles de la cita y acceso rápido para compartir por WhatsApp Web.
- **Cancelación extemporánea:** Intento de anular o reprogramar una cita cuando faltan menos de 2 horas para su inicio, bloqueado por regla de negocio (`RN-07` / `RN-13`).
- **Reprogramación:** Cambio controlado de fecha y hora de una cita activa hacia un nuevo horario disponible, conservando trazabilidad en el historial.
- **Tarjeta profesional:** Número oficial que acredita el ejercicio legal de un profesional de la salud.
- **Dashboard:** Panel visual con indicadores clave (total de pacientes, médicos activos, citas agendadas, atendidas y canceladas) para apoyar la gestión administrativa.

#### 1.7.2. Acrónimos

| Acrónimo | Descripción |
| :--- | :--- |
| **SRS** | Software Requirements Specification (Especificación de Requisitos de Software). |
| **MVP** | Minimum Viable Product (Producto Mínimo Viable). |
| **RBAC** | Role-Based Access Control (Control de Acceso Basado en Roles). |
| **API** | Application Programming Interface (Interfaz de Programación de Aplicaciones). |
| **REST** | Representational State Transfer (Transferencia de Estado Representacional). |
| **MVC** | Model View Controller (Modelo-Vista-Controlador). |
| **ORM** | Object-Relational Mapping (Mapeo Objeto-Relacional — Eloquent en Laravel). |
| **UX / UI** | User Experience / User Interface (Experiencia de Usuario / Interfaz de Usuario). |
| **HTML / CSS / JS** | Lenguajes base de la interfaz web (HyperText Markup Language, Cascading Style Sheets, JavaScript). |
| **PHP** | Hypertext Preprocessor (Lenguaje de programación backend ejecutado en Laravel). |
| **DB / SQL** | Data Base / Structured Query Language. |
| **CRUD** | Create, Read, Update, Delete (Crear, Consultar, Actualizar y Eliminar). |
| **ACID** | Atomicity, Consistency, Isolation, Durability (Propiedades de transacciones en MySQL). |
| **HTTP / HTTPS** | Hypertext Transfer Protocol (Secure). |
| **JSON** | JavaScript Object Notation. |
| **CSV** | Comma-Separated Values (Formato tabular de exportación de reportes). |
| **KPI** | Key Performance Indicator (Indicador Clave de Desempeño). |

#### 1.7.3. Abreviaturas

- **RF:** Requerimiento Funcional.
- **RNF:** Requerimiento No Funcional.
- **HU:** Historia de Usuario.
- **CU:** Caso de Uso.
- **RN:** Regla de Negocio.
- **CP:** Caso de Prueba.
- **TP:** Tarjeta Profesional.
- **CC / TI / CE / PA:** Cédula de Ciudadanía / Tarjeta de Identidad / Cédula de Extranjería / Pasaporte.
- **ej.:** Ejemplo.
- **máx. / mín.:** Máximo / Mínimo.

### 1.8. Referencias

- Congreso de Colombia. (2012). *Ley Estatutaria 1581 de 2012: Por la cual se dictan disposiciones generales para la protección de datos personales*.
- Presidencia de la República de Colombia. (2013). *Decreto 1377 de 2013: Reglamentación parcial de la Ley 1581 de 2012*.
- Departamento Administrativo Nacional de Estadística (DANE). (2023). *Indicadores básicos de tenencia y uso de TIC en hogares*. https://www.dane.gov.co/
- IEEE Computer Society. (1998). *IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications*.
- Laravel LLC. (2024). *Laravel 11.x Official Documentation — Routing, Eloquent ORM, Validation, Testing & Database Transactions*. https://laravel.com/docs/11.x
- Oracle Corporation. (2024). *MySQL 8.0 Reference Manual — InnoDB Locking and Transactions*. https://dev.mysql.com/doc/refman/8.0/en/

### 1.9. Resumen

Este documento define los requisitos funcionales, no funcionales, historias de usuario, casos de uso, arquitectura e instrumentos de verificación del sistema web **MediTurno**, orientado a resolver la desorganización del agendamiento manual en consultorios médicos y centros de salud pequeños. Frente a los referentes analizados en la sección 1.3.1, MediTurno aporta una solución unificada y robusta que combina acceso seguro inicial mediante Gatekeeper con selección de 3 perfiles institucionales (**Pacientes**, **Profesionales Médicos**, **Administrador**), protección activa contra fuerza bruta, control de acceso estricto por roles (RBAC), generación dinámica de calendarios, prevención transaccional de citas duplicadas en MySQL, autogestión de cancelaciones/reprogramaciones y reportes administrativos.

---

## 2. Descripción general

**MediTurno** es una aplicación web multiusuario diseñada para digitalizar, centralizar y controlar el ciclo de vida completo de la programación de citas médicas. El sistema se organiza en módulos integrados que comparten una base de datos relacional centralizada en MySQL y operan bajo políticas estrictas de validación en servidor y autorización por roles.

### 2.1. Perspectiva del producto

El sistema sigue una arquitectura cliente-servidor en tres capas desacopladas:

1. **Capa de Presentación (Frontend):** Aplicación web responsiva SPA construida con React 18, Vite 5 y Tailwind CSS 3 (compilada y servida por Laravel en producción), siguiendo la regla cromática botánica Seed (`#fcfcf7` Snow White de fondo neutro, `#1c3a13` Forest Depths de contraste y `#d3fa99` Lime Pulse para acentos e interacciones clave), con soporte nativo de **Modo Oscuro Universal persistente** (`#0d170a` fondo noche, `#162812` superficies y `#284520` bordes) conmutable para todos los roles.
2. **Capa de Lógica de Negocio (Backend API REST):** Implementada en **Laravel 11 (PHP 8.2)** bajo patrón MVC + Capa de Servicios (`AgendaDisponibilidadService`), responsable de la autenticación por cookies `HttpOnly` cifradas, validación de formularios, reglas de negocio (`RN-01` a `RN-13`), control de concurrencia mediante transacciones pesimistas (`lockForUpdate()`) y generación de reportes.
3. **Capa de Datos (Persistencia):** Base de datos relacional **MySQL 8.0** con integridad referencial mediante llaves foráneas, restricciones de unicidad (`email`, `numero_documento`, `tarjeta_profesional`, `codigo_reserva`), índices compuestos de disponibilidad y tablas de auditoría (`historial_citas`, `notificaciones`).

### 2.2. Características de los usuarios y Perfiles Institucionales (v1.2.0)

A partir de la versión **v1.2.0**, el sistema consolida su arquitectura en torno a la tríada fundamental de usuarios del MVP clínico, manteniendo la política estricta de **Gatekeeper Inicial Obligatorio** (ningún contenido sensible, catálogo ni panel operativo es visible sin autenticación previa):

- **1. Perfil Pacientes (`paciente`):** Usuario final que autogestiona su salud. Puede registrarse, iniciar sesión validando su perfil, consultar disponibilidad de turnos, reservar citas médicas, consultar sus citas activas e histórico, cancelar o reprogramar citas con anticipación mínima de 2 horas y revisar sus notificaciones. Tiene estrictamente restringido el acceso a agendas de otros pacientes, agendas de profesionales médicos y paneles administrativos.
- **2. Perfil Profesionales Médicos (`profesional` / `medico`):** Personal asistencial de la salud. Accede de forma exclusiva a su agenda cronológica diaria (`/medico/agenda`), visualiza los pacientes asignados a sus turnos con su motivo de consulta y actualiza el estado clínico de la cita a `completada` o `no_asistio`. No tiene acceso a datos de otros profesionales ni a módulos administrativos.
- **3. Perfil Administrador (`administrador`):** Usuario directivo encargado de la gestión integral del centro médico. Dispone de un panel centralizado (`/admin/dashboard`) con pestañas para administración de profesionales (alta, especialidad, activación y configuración de horarios semanales sin solapamiento), especialidades médicas, registro y consulta de pacientes, y reportes operativos filtrados con exportación en CSV.

### 2.3. Restricciones

- El sistema debe funcionar en navegadores web modernos (Google Chrome, Mozilla Firefox, Microsoft Edge) en equipos de escritorio, tabletas y teléfonos móviles.
- La pila tecnológica obligatoria en servidor y persistencia es **Laravel (PHP >= 8.2)** y **MySQL (>= 8.0)**.
- La autenticación del cliente se transporta mediante cookies de sesión `HttpOnly` cifradas con `credentials: 'include'`, quedando prohibido almacenar tokens sensibles en `localStorage`.
- Por tratarse de un proyecto académico desarrollado en el marco del **SENA**, los datos cargados en pruebas y demostraciones deben ser exclusivamente ficticios, respetando los principios de privacidad de la **Ley 1581 de 2012**.
- El sistema no implementa diagnósticos médicos, historias clínicas electrónicas ni pasarelas de pago.

### 2.4. Suposiciones y dependencias

- Se asume que los usuarios cuentan con conexión a internet y un navegador web actualizado.
- Se asume que la sede médica dispone de los datos reales de sus especialidades, tarjetas profesionales de sus médicos y jornadas semanales de atención para su carga inicial por el administrador.
- En entorno local o de despliegue, el sistema depende de la disponibilidad del servicio de base de datos MySQL 8.0 y del entorno de ejecución PHP 8.2+.
- La funcionalidad de compartir resumen por WhatsApp Web depende de que el dispositivo del paciente cuente con acceso a `wa.me` o WhatsApp instalado.

---

## 3. Requisitos específicos

### 3.1. Requisitos comunes de las interfaces

Las interfaces del sistema mantienen coherencia visual mediante la regla cromática 60-30-10, tipografía legible (`Inter` / `Poppins`), retroalimentación inmediata en formularios (bordes rojos y mensajes descriptivos que se limpian al editar), estados de carga mediante `SkeletonLoader`, estados vacíos con llamado a la acción (`EmptyState`) y notificaciones flotantes (`Toast`) en la esquina superior derecha.

#### 3.1.1. Interfaces de usuario (v2.0.0)

- **Conmutador de Modo Oscuro Universal (Azul Clínico Dual):** Control visible tipo switch/botón (`ThemeToggle.jsx`) ubicado en la barra de navegación principal (escritorio y cajón móvil) y en la cabecera del Gatekeeper de acceso. Permite a cualquier usuario (Paciente, Médico o Administrador) alternar instantáneamente entre modo claro y modo oscuro. Su elección se persiste en `localStorage ('mediturno_theme')`, aplicando dinámicamente la clase `.dark` sobre el elemento raíz `<html>` y preservando el contraste según directrices WCAG 2.1 AA en formularios, botones, tablas y tarjetas.
- **Gatekeeper Inicial Obligatorio:** Pantalla de acceso único (`/` y `/login`). No permite la visualización de ningún contenido clínico, catálogo ni panel administrativo sin previa autenticación exitosa. Autentica mediante correo y contraseña con redirección automática al panel autorizado del rol, retroalimentación de bloqueo por fuerza bruta, conmutador de tema visual, enlace de recuperación de contraseña (`/recuperar-password`) y acceso al registro de pacientes (`/registro`).
- **Módulo Paciente y Reserva con Mini Calendario Desplegable:** Portal personal con reserva guiada de citas (`/paciente/reservar`), dotado de un **Mini Calendario Desplegable interactivo** (`MiniCalendarioDesplegable.jsx`) en el Paso 3 (*"Selecciona una fecha hábil"*), que permite navegar entre meses, deshabilita días pasados y actualiza la consulta de franjas horarias libres en tiempo real; voucher digital de confirmación y panel de gestión de citas (`/paciente/citas`) con modales de cancelación y reprogramación compatibles con modo oscuro.
- **Módulo Profesional Médico:** Agenda clínica diaria (`/medico/agenda`) con visualización de pacientes citados y registro de atención (`completada` o `no_asistio`), totalmente optimizada para baja luminosidad en consultorio.
- **Módulo Administrador:** Tablero integral de control (`/admin/dashboard`) con 5 tarjetas de KPIs y pestañas independientes para **Profesionales** (con modal de configuración de horarios y bloqueos), **Especialidades**, **Pacientes** y **Reportes y Citas** (con filtros y exportación CSV).

#### 3.1.2. Interfaces de hardware

El sistema opera en computadores portátiles o de escritorio, tabletas y teléfonos inteligentes con pantalla táctil o periféricos estándar (teclado y ratón) y conectividad de red.

#### 3.1.3. Interfaces de software

- **Motor de Base de Datos:** MySQL 8.0 en desarrollo y pruebas (`mediturno` / `mediturno_test`), y PostgreSQL administrado en producción (Render).
- **Framework Backend:** Laravel 11 sobre PHP 8.2.
- **Cliente Web:** React 18 + Vite 5 + Tailwind CSS 3 + Lucide React + React Router DOM v6.
- **Integración Externa Ligera:** Enlace dinámico hacia WhatsApp Web (`https://wa.me/...`) con texto URL-encoded del comprobante de reserva.

#### 3.1.4. Interfaces de comunicación

La comunicación entre cliente y servidor se realiza mediante peticiones HTTP/HTTPS RESTful en formato JSON (`/api/*`) con transporte de credenciales mediante cookies `HttpOnly` (`credentials: 'include'`), respondiendo con códigos de estado HTTP estándar (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`, `429 Too Many Requests`).

### 3.2. Historias de Usuario

Cada historia de usuario (`HU`) corresponde de forma directa a un requerimiento funcional (`RF`) con el mismo número, garantizando trazabilidad 1 a 1 entre ambos elementos del documento.

| HU-01 │ RF1 – Registrar paciente en la plataforma | |
| :--- | :--- |
| **Descripción:** Como paciente quiero poder registrarme en la plataforma con mis datos personales para solicitar citas médicas según mi rol asignado. | |
| **Criterios de validación**<br>• Completar nombre, apellido, documento, teléfono, fecha de nacimiento, correo y contraseña.<br>• No permitir correos o números de documento duplicados.<br>• Regla legal de documento por edad: menores de 18 años deben registrarse obligatoriamente con Tarjeta de Identidad (TI) y no pueden seleccionar Cédula de Ciudadanía (CC), presentando un mensaje explicativo legal (Decreto 1260 de 1970).<br>• Validar aceptación de política de tratamiento de datos (Ley 1581 de 2012).<br>• Almacenar la contraseña cifrada mediante hashing y asignar rol `paciente`. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-02 │ RF2 – Iniciar sesión segura con selección de perfil institucional y protección contra fuerza bruta | |
| :--- | :--- |
| **Descripción:** Como usuario registrado quiero iniciar sesión seleccionando mi perfil institucional (**Pacientes**, **Profesionales Médicos** o **Administrador**) con correo y contraseña, de modo que el sistema valide mi perfil, prevenga ataques de fuerza bruta y me dirija únicamente a mi módulo autorizado. | |
| **Criterios de validación**<br>• Selección obligatoria de uno de los 3 perfiles institucionales en la pantalla Gatekeeper inicial.<br>• Verificación estricta de que la cuenta pertenezca al perfil seleccionado (rechazo con HTTP `403 Forbidden` si un paciente intenta ingresar como profesional o administrador, y viceversa).<br>• Credenciales válidas autentican mediante sesión segura en cookie `HttpOnly` y regeneran el token de sesión.<br>• Protección contra fuerza bruta: tras 5 intentos fallidos consecutivos se activa un bloqueo temporal de 60 segundos devolviendo código HTTP `429 Too Many Requests` y cabecera `Retry-After`.<br>• Redirección automática a la vista correspondiente: `/paciente/citas`, `/medico/agenda` o `/admin/dashboard`. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-03 │ RF3 – Cerrar sesión de forma segura | |
| :--- | :--- |
| **Descripción:** Como usuario autenticado quiero cerrar mi sesión desde la barra de navegación para proteger mi cuenta al finalizar el uso del sistema. | |
| **Criterios de validación**<br>• Invalidación de la sesión activa en Laravel (`Auth::logout` + `invalidate` + regeneración de token).<br>• Limpieza del estado de usuario en cliente.<br>• Redirección a la pantalla Gatekeeper inicial `/login`.<br>• Imposibilidad de acceder a rutas privadas tras cerrar sesión. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 2 pts |

| HU-04 │ RF4 – Consultar especialidades y directorio médico en agendamiento | |
| :--- | :--- |
| **Descripción:** Como paciente o administrador autenticado quiero consultar el catálogo de especialidades y médicos activos en el flujo de reserva o gestión para identificar el profesional adecuado antes de agendar. | |
| **Criterios de validación**<br>• Buscador interactivo filtra por especialidad médica, nombre del profesional o tarjeta profesional.<br>• Tarjetas de médicos muestran iniciales, especialidad, calificación, tarjeta profesional y consultorio.<br>• Selección directa del profesional para avanzar hacia la selección de fecha y franja horaria disponible. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-05 │ RF5 – Recuperar y restablecer contraseña de acceso | |
| :--- | :--- |
| **Descripción:** Como usuario registrado (Paciente, Profesional Médico o Administrador) quiero poder recuperar mi contraseña desde `/recuperar-password` cuando la olvide, recibiendo un enlace seguro de un solo uso para definir una nueva clave. | |
| **Criterios de validación**<br>• Solicita el correo electrónico registrado en `POST /api/auth/forgot-password` con limitador de tasa (`RateLimiter`).<br>• Genera token seguro de un solo uso con vigencia de 60 minutos en `password_reset_tokens`.<br>• Si no hay servidor SMTP disponible (`MAIL_MAILER=log` o bloqueo de puerto), genera un enlace directo seguro sin producir errores `500`.<br>• Permite definir la nueva contraseña (mínimo 8 caracteres) en `/restablecer-password`. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-06 │ RF6 – Registrar pacientes desde administración | |
| :--- | :--- |
| **Descripción:** Como administrador quiero registrar nuevos pacientes desde el panel administrativo para dar de alta usuarios que solicitan apoyo en recepción. | |
| **Criterios de validación**<br>• Formulario valida nombre, apellido, documento único, teléfono, fecha de nacimiento pasada y correo único.<br>• El registro se ejecuta de forma atómica en las tablas `users` y `pacientes`.<br>• El nuevo paciente aparece inmediatamente en el listado administrativo. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-07 │ RF7 – Consultar listado administrativo de pacientes | |
| :--- | :--- |
| **Descripción:** Como administrador quiero consultar la lista de pacientes registrados con su documento, contacto y total de citas para llevar control administrativo. | |
| **Criterios de validación**<br>• Solo usuarios con rol `administrador` acceden a `GET /api/pacientes` (`403` para otros roles).<br>• La tabla muestra nombre, correo, tipo/número de documento, teléfono, fecha de nacimiento y conteo de citas. | **Métricas**<br>Valor: Medio<br>Prioridad: Media<br>Estimación: 2 pts |

| HU-08 │ RF8 – Crear y editar especialidades médicas | |
| :--- | :--- |
| **Descripción:** Como administrador quiero crear y modificar especialidades médicas para mantener actualizado el catálogo de servicios de salud ofrecidos. | |
| **Criterios de validación**<br>• Validar nombre único (mínimo 3 caracteres), descripción y duración promedio.<br>• Solo el administrador puede crear o editar (`403` para otros roles).<br>• Los cambios se reflejan de inmediato en la Landing Page y en el selector de reserva. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-09 │ RF9 – Activar o desactivar especialidades médicas | |
| :--- | :--- |
| **Descripción:** Como administrador quiero activar o desactivar especialidades desde la tabla administrativa para controlar qué áreas están disponibles para agendamiento público. | |
| **Criterios de validación**<br>• El estado `activa` alterna sin eliminar registros históricos.<br>• Las especialidades inactivas no aparecen en el catálogo público de reserva, pero siguen visibles en el panel administrativo. | **Métricas**<br>Valor: Medio<br>Prioridad: Media<br>Estimación: 2 pts |

| HU-10 │ RF10 – Registrar profesionales médicos con agenda inicial | |
| :--- | :--- |
| **Descripción:** Como administrador quiero registrar nuevos profesionales médicos asociando su especialidad, tarjeta profesional y consultorio para habilitarlos en el sistema. | |
| **Criterios de validación**<br>• Validar correo único y tarjeta profesional única.<br>• Crear usuario, perfil médico y jornada semanal estándar (Lunes a Viernes) dentro de una transacción.<br>• Emitir notificación de bienvenida al profesional. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-11 │ RF11 – Activar o desactivar profesionales médicos | |
| :--- | :--- |
| **Descripción:** Como administrador quiero activar o desactivar médicos sin eliminarlos del historial para controlar su disponibilidad operativa e inicio de sesión. | |
| **Criterios de validación**<br>• Actualiza `activo` tanto en `medicos` como en `users`.<br>• Un médico inactivo no aparece disponible para nuevas reservas y recibe rechazo `409` si se intenta agendar con él. | **Métricas**<br>Valor: Alto<br>Prioridad: Media<br>Estimación: 2 pts |

| HU-12 │ RF12 – Configurar horarios de atención semanal sin superposición | |
| :--- | :--- |
| **Descripción:** Como administrador quiero agregar y eliminar bloques horarios semanales de un profesional evitando traslapes para definir correctamente su disponibilidad. | |
| **Criterios de validación**<br>• Seleccionar día de la semana (1 a 7), hora inicio, hora fin (`hora_fin > hora_inicio`) y duración estándar.<br>• Rechazar con `409 Conflict` cualquier bloque que se superponga con otro activo del mismo médico y día.<br>• Permitir eliminar bloques individuales. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-13 │ RF13 – Registrar bloqueos de horario (descansos / vacaciones) | |
| :--- | :--- |
| **Descripción:** Como administrador o profesional médico quiero registrar bloqueos temporales de agenda para inhabilitar reservas durante descansos, incapacidades o vacaciones. | |
| **Criterios de validación**<br>• Registrar `fecha_hora_inicio`, `fecha_hora_fin` (`fin > inicio`), tipo y motivo.<br>• El cálculo de disponibilidad marca las franjas coincidentes como `Bloqueado` e impide reservas sobre ellas. | **Métricas**<br>Valor: Medio<br>Prioridad: Media<br>Estimación: 3 pts |

| HU-14 │ RF14 – Generar calendario de fechas hábiles y selección por mini calendario interactivo | |
| :--- | :--- |
| **Descripción:** Como paciente quiero visualizar los días hábiles del médico seleccionado mediante un carrusel de accesos rápidos y un mini calendario desplegable con navegación mensual para escoger con precisión la fecha de mi consulta médica. | |
| **Criterios de validación**<br>• `AgendaDisponibilidadService::generarCalendario()` consulta las jornadas activas del profesional y retorna las fechas próximas indicando cupos libres.<br>• El mini calendario desplegable (`MiniCalendarioDesplegable.jsx`) permite navegar libremente entre meses con etiquetas en español (`Enero` a `Diciembre`).<br>• Se deshabilitan de forma determinística las fechas pasadas (`cursor-not-allowed`) para evitar selecciones anacrónicas.<br>• Al seleccionar un día, el campo de fecha se actualiza y sincroniza en tiempo real la disponibilidad de franjas horarias en MySQL.<br>• Permite volver rápidamente a la fecha actual mediante el botón *"Hoy"*. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-15 │ RF15 – Consultar franjas horarias disponibles en tiempo real | |
| :--- | :--- |
| **Descripción:** Como paciente quiero ver la cuadrícula de horarios libres y ocupados para una fecha dada para elegir una franja disponible en el momento de reservar. | |
| **Criterios de validación**<br>• Descuenta horarios anteriores al momento actual (`Pasado`), bloqueos (`Bloqueado`) y citas activas (`Ocupado`).<br>• Muestra franjas libres en verde esmeralda y ocupadas deshabilitadas en gris.<br>• Si un día está lleno, sugiere saltar al próximo día con cupos libres. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-16 │ RF16 – Reservar cita médica con prevención de solapamiento | |
| :--- | :--- |
| **Descripción:** Como paciente quiero confirmar la reserva de un turno disponible para recibir un código único y garantizar que nadie más pueda tomar el mismo horario. | |
| **Criterios de validación**<br>• Ejecución en transacción MySQL con `lockForUpdate()` verificando colisiones.<br>• Rechaza fechas pasadas (`400`) y colisiones simultáneas (`409 Conflict`).<br>• Genera código único `MT-YYYYMM-XXXX`, registra auditoría en `historial_citas` y crea notificaciones. | **Métricas**<br>Valor: Crítico<br>Prioridad: Alta<br>Estimación: 8 pts |

| HU-17 │ RF17 – Emitir voucher de confirmación y enlace a WhatsApp Web | |
| :--- | :--- |
| **Descripción:** Como paciente quiero visualizar e imprimir un voucher tras reservar mi cita y poder enviarlo por WhatsApp Web para conservar un respaldo inmediato de mi turno. | |
| **Criterios de validación**<br>• Muestra código único, médico, especialidad, fecha, hora y consultorio.<br>• Incluye enlace dinámico `https://wa.me/...` con el resumen completo pre-cargado.<br>• Ofrece acciones para imprimir resumen, agendar otra cita o ir a "Mis Citas". | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-18 │ RF18 – Manejo automático de conflicto de concurrencia (Error 409) en reservas | |
| :--- | :--- |
| **Descripción:** Como paciente quiero que el sistema me informe claramente si el horario que elegí acaba de ser tomado por otro usuario y actualice los cupos disponibles sin perder mi selección de médico. | |
| **Criterios de validación**<br>• Cuando ocurre una colisión real de concurrencia (`409 Conflict`), la UI muestra un `Toast` de alerta explicativo.<br>• Limpia el slot seleccionado y recarga automáticamente los horarios disponibles sin recargar la página. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 2 pts |

| HU-19 │ RF19 – Consultar mis citas programadas e historial (Paciente) | |
| :--- | :--- |
| **Descripción:** Como paciente quiero consultar mis citas separadas en "Programadas" e "Historial" para hacer seguimiento a mis turnos activos y pasados. | |
| **Criterios de validación**<br>• El paciente solo visualiza sus propias citas (`paciente_id` del usuario autenticado).<br>• Badges semánticos diferenciados por estado (`programada`, `confirmada`, `cancelada`, `completada`, `no_asistio`).<br>• Estado vacío amigable (`EmptyState`) con acceso directo a reservar primera cita. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-20 │ RF20 – Cancelar cita médica con regla mínima de 2 horas | |
| :--- | :--- |
| **Descripción:** Como paciente quiero cancelar una cita futura para liberar el horario cuando no pueda asistir, respetando la anticipación mínima exigida por el centro médico. | |
| **Criterios de validación**<br>• Si faltan $\ge 2\text{ horas}$, abre modal de confirmación, cambia estado a `cancelada`, libera el slot y registra auditoría.<br>• Si faltan $< 2\text{ horas}$, deshabilita el botón en UI con tooltip informativo y el backend rechaza con `400`.<br>• Impide cancelar citas ajenas (`403 Forbidden`). | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 5 pts |

| HU-21 │ RF21 – Reprogramar cita médica hacia un nuevo horario disponible | |
| :--- | :--- |
| **Descripción:** Como paciente quiero reprogramar una cita programada o confirmada hacia otra fecha y hora disponible sin tener que cancelarla y crearla desde cero. | |
| **Criterios de validación**<br>• Respeta la regla de anticipación mínima de 2 horas respecto a la cita original.<br>• Valida en transacción `lockForUpdate()` que el nuevo horario sea futuro y esté libre (`409` si hay conflicto).<br>• Registra el cambio de fecha/hora en `historial_citas` y notifica al usuario. | **Métricas**<br>Valor: Alto<br>Prioridad: Media<br>Estimación: 5 pts |

| HU-22 │ RF22 – Consultar agenda médica por fecha e historial | |
| :--- | :--- |
| **Descripción:** Como profesional médico quiero consultar mis citas filtrando por el día actual, una fecha específica o historial completo para organizar mi jornada de atención. | |
| **Criterios de validación**<br>• El profesional solo visualiza citas asignadas a su propio `medico_id`.<br>• Muestra contadores de turnos totales, por atender, atendidas e inasistencias.<br>• Permite alternar entre "Hoy", selector de fecha y "Historial Completo". | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-23 │ RF23 – Actualizar estado de atención de la cita (Atendida / Inasistencia) | |
| :--- | :--- |
| **Descripción:** Como profesional médico quiero marcar una cita como atendida (`completada`) o registrar inasistencia (`no_asistio`) para cerrar la atención y bloquear cambios posteriores. | |
| **Criterios de validación**<br>• Solo el médico dueño de la agenda o un administrador pueden cambiar el estado.<br>• Una vez en `completada`, `no_asistio` o `cancelada`, la cita queda inmutable (`400` ante nuevos cambios).<br>• Registra trazabilidad en `historial_citas` y notifica al paciente. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-24 │ RF24 – Visualizar dashboard administrativo con indicadores clave | |
| :--- | :--- |
| **Descripción:** Como administrador quiero ver tarjetas con métricas consolidadas en tiempo real para monitorear la operación general del centro médico. | |
| **Criterios de validación**<br>• Muestra Total Pacientes, Médicos Activos, Citas Agendadas, Citas Atendidas y Citas Canceladas calculados desde MySQL.<br>• Acceso restringido únicamente al rol `administrador`. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

| HU-25 │ RF25 – Generar y exportar reportes filtrados de citas (CSV) | |
| :--- | :--- |
| **Descripción:** Como administrador quiero filtrar todas las citas por rango de fechas, profesional y estado, y exportar los resultados en CSV para análisis administrativo. | |
| **Criterios de validación**<br>• Endpoint `GET /api/reportes/citas` aplica filtros combinables y retorna resumen numérico por estado.<br>• El botón "Exportar CSV" descarga un archivo legible con los registros filtrados. | **Métricas**<br>Valor: Alto<br>Prioridad: Media<br>Estimación: 5 pts |

| HU-26 │ RF26 – Consultar y marcar notificaciones internas del sistema | |
| :--- | :--- |
| **Descripción:** Como usuario autenticado quiero recibir y revisar avisos internos sobre reservas, cancelaciones, reprogramaciones y atenciones para mantenerme informado en todo momento. | |
| **Criterios de validación**<br>• La campana en la barra superior muestra el contador de notificaciones no leídas.<br>• Al abrir la bandeja, las notificaciones se marcan como leídas mediante `POST /api/notificaciones/leer`. | **Métricas**<br>Valor: Medio<br>Prioridad: Media<br>Estimación: 2 pts |

| HU-27 │ RF27 – Alternar y persistir modo visual claro / modo oscuro universal | |
| :--- | :--- |
| **Descripción:** Como usuario del sistema (Paciente, Profesional Médico o Administrador) quiero poder alternar entre modo claro y modo oscuro desde un control accesible en la interfaz, recordando mi preferencia de forma persistente para reducir la fatiga visual en turnos prolongados o entornos de baja iluminación. | |
| **Criterios de validación**<br>• Conmutador visible en la barra de navegación (`ThemeToggle.jsx`) y en la cabecera del Gatekeeper (`LoginPage.jsx`).<br>• Alterna la clase `.dark` sobre el elemento raíz del DOM (`<html>`) y actualiza el atributo `colorScheme`.<br>• Persiste la elección del usuario en `localStorage` (`mediturno_theme`).<br>• Si no existe preferencia previa, adopta la configuración del sistema operativo (`prefers-color-scheme`).<br>• Mantiene legibilidad y contraste óptimo (WCAG 2.1 AA $\ge 4.5:1$) en textos, formularios, botones, tablas y badges de estado en todas las vistas de los 3 perfiles. | **Métricas**<br>Valor: Alto<br>Prioridad: Alta<br>Estimación: 3 pts |

---

### 3.2.1. Diagramas de Casos de Uso

Los siguientes diagramas representan los 27 casos de uso del sistema (`CU-01` a `CU-27`) con sus actores e interacciones (`<<include>>` y `<<extend>>`):

#### CU-01 — Registrar paciente en la plataforma
```mermaid
flowchart LR
  P([Paciente]) --- CU01((CU-01: Registrar paciente))
  CU01 -. "<<include>>" .-> VAL((Validar correo y documento único))
  CU01 --- S([Sistema])
```

#### CU-02 — Iniciar sesión en la plataforma
```mermaid
flowchart LR
  U([Usuario]) --- CU02((CU-02: Iniciar sesión))
  CU02 -. "<<include>>" .-> RBAC((Redirigir según rol RBAC))
  CU02 --- S([Sistema])
```

#### CU-03 — Cerrar sesión de forma segura
```mermaid
flowchart LR
  U([Usuario autenticado]) --- CU03((CU-03: Cerrar sesión))
  CU03 --- S([Sistema])
```

#### CU-04 — Consultar especialidades y directorio médico público
```mermaid
flowchart LR
  V([Visitante / Paciente]) --- CU04((CU-04: Consultar catálogo público))
  CU04 -. "<<extend>>" .-> BUS((Buscar especialidad o médico))
  CU04 --- S([Sistema])
```

#### CU-05 — Recuperar y restablecer contraseña de acceso
```mermaid
flowchart LR
  U([Usuario registrado]) --- CU05((CU-05: Recuperar contraseña))
  CU05 -. "<<include>>" .-> TOK((Generar token 60 min))
  CU05 --- S([Sistema])
```

#### CU-06 — Registrar pacientes desde administración
```mermaid
flowchart LR
  A([Administrador]) --- CU06((CU-06: Registrar paciente Admin))
  CU06 --- S([Sistema])
```

#### CU-07 — Consultar listado administrativo de pacientes
```mermaid
flowchart LR
  A([Administrador]) --- CU07((CU-07: Listar pacientes))
  CU07 --- S([Sistema])
```

#### CU-08 — Crear y editar especialidades médicas
```mermaid
flowchart LR
  A([Administrador]) --- CU08((CU-08: Crear/editar especialidades))
  CU08 --- S([Sistema])
```

#### CU-09 — Activar o desactivar especialidades médicas
```mermaid
flowchart LR
  A([Administrador]) --- CU09((CU-09: Activar/desactivar especialidad))
  CU09 -. "<<extend>>" .-> CU08((CU-08: Gestionar especialidades))
  CU09 --- S([Sistema])
```

#### CU-10 — Registrar profesionales médicos con agenda inicial
```mermaid
flowchart LR
  A([Administrador]) --- CU10((CU-10: Registrar profesional))
  CU10 -. "<<include>>" .-> HOR((Crear jornada estándar Lun-Vie))
  CU10 --- S([Sistema])
```

#### CU-11 — Activar o desactivar profesionales médicos
```mermaid
flowchart LR
  A([Administrador]) --- CU11((CU-11: Activar/desactivar médico))
  CU11 --- S([Sistema])
```

#### CU-12 — Configurar horarios de atención semanal sin superposición
```mermaid
flowchart LR
  A([Administrador]) --- CU12((CU-12: Configurar horarios semanales))
  CU12 -. "<<include>>" .-> SOL((Validar no superposición))
  CU12 --- S([Sistema])
```

#### CU-13 — Registrar bloqueos de horario
```mermaid
flowchart LR
  A([Administrador / Médico]) --- CU13((CU-13: Registrar bloqueo horario))
  CU13 --- S([Sistema])
```

#### CU-14 — Generar calendario de fechas hábiles y selección por mini calendario interactivo
```mermaid
flowchart LR
  P([Paciente]) --- CU14((CU-14: Seleccionar fecha hábil / Mini Calendario))
  CU14 -. "<<extend>>" .-> CAL((Navegación mensual y bloqueo de pasados))
  CU14 --- S([Sistema])
```

#### CU-15 — Consultar franjas horarias disponibles en tiempo real
```mermaid
flowchart LR
  P([Paciente]) --- CU15((CU-15: Consultar slots disponibles))
  CU15 -. "<<include>>" .-> CU14((CU-14: Generar calendario))
  CU15 --- S([Sistema])
```

#### CU-16 — Reservar cita médica con prevención de solapamiento
```mermaid
flowchart LR
  P([Paciente]) --- CU16((CU-16: Reservar cita médica))
  CU16 -. "<<include>>" .-> CU15((CU-15: Verificar disponibilidad))
  CU16 -. "<<include>>" .-> CU26((CU-26: Emitir notificación))
  CU16 --- S([Sistema])
```

#### CU-17 — Emitir voucher de confirmación y enlace a WhatsApp Web
```mermaid
flowchart LR
  P([Paciente]) --- CU17((CU-17: Emitir voucher y WhatsApp))
  CU17 -. "<<extend>>" .-> CU16((CU-16: Reservar cita))
  CU17 --- S([Sistema])
```

#### CU-18 — Manejo automático de conflicto de concurrencia (Error 409)
```mermaid
flowchart LR
  P([Paciente]) --- CU18((CU-18: Recibir alerta 409 y refrescar slots))
  CU18 -. "<<extend>>" .-> CU16((CU-16: Reservar cita))
  CU18 --- S([Sistema])
```

#### CU-19 — Consultar mis citas programadas e historial
```mermaid
flowchart LR
  P([Paciente]) --- CU19((CU-19: Consultar mis citas))
  CU19 --- S([Sistema])
```

#### CU-20 — Cancelar cita médica con regla mínima de 2 horas
```mermaid
flowchart LR
  P([Paciente]) --- CU20((CU-20: Cancelar cita))
  CU20 -. "<<extend>>" .-> CU19((CU-19: Consultar mis citas))
  CU20 -. "<<include>>" .-> CU26((CU-26: Notificar liberación))
  CU20 --- S([Sistema])
```

#### CU-21 — Reprogramar cita médica hacia un nuevo horario disponible
```mermaid
flowchart LR
  P([Paciente]) --- CU21((CU-21: Reprogramar cita))
  CU21 -. "<<extend>>" .-> CU19((CU-19: Consultar mis citas))
  CU21 -. "<<include>>" .-> CU15((CU-15: Consultar disponibilidad))
  CU21 --- S([Sistema])
```

#### CU-22 — Consultar agenda médica por fecha e historial
```mermaid
flowchart LR
  M([Profesional Médico]) --- CU22((CU-22: Consultar agenda médica))
  CU22 --- S([Sistema])
```

#### CU-23 — Actualizar estado de atención de la cita
```mermaid
flowchart LR
  M([Profesional Médico]) --- CU23((CU-23: Marcar Atendida / Inasistencia))
  CU23 -. "<<extend>>" .-> CU22((CU-22: Consultar agenda))
  CU23 -. "<<include>>" .-> CU26((CU-26: Notificar al paciente))
  CU23 --- S([Sistema])
```

#### CU-24 — Visualizar dashboard administrativo con indicadores clave
```mermaid
flowchart LR
  A([Administrador]) --- CU24((CU-24: Ver dashboard KPIs))
  CU24 --- S([Sistema])
```

#### CU-25 — Generar y exportar reportes filtrados de citas (CSV)
```mermaid
flowchart LR
  A([Administrador]) --- CU25((CU-25: Generar y exportar reportes))
  CU25 --- S([Sistema])
```

#### CU-26 — Consultar y marcar notificaciones internas del sistema
```mermaid
flowchart LR
  U([Usuario autenticado]) --- CU26((CU-26: Consultar notificaciones))
  CU26 --- S([Sistema])
```

#### CU-27 — Alternar y persistir modo visual claro / modo oscuro universal
```mermaid
flowchart LR
  U([Usuario de cualquier rol]) --- CU27((CU-27: Alternar Modo Claro / Modo Oscuro))
  CU27 -. "<<include>>" .-> STO((Persistir en localStorage))
  CU27 --- S([Sistema])
```

---

### 3.3. Requerimientos Funcionales

A continuación, se detallan los 27 requerimientos funcionales del sistema, numerados de forma correlativa y correspondientes 1 a 1 con las Historias de Usuario (`RF ↔ HU`).

| **Identificador:** RF1 | **Nombre:** Registrar paciente | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF2 (Iniciar sesión) / RF6 (Registrar paciente Admin) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `RegistroPage.jsx` / Formulario de registro | |
| **Entrada:**<br>• Nombre y apellido.<br>• Tipo y número de documento.<br>• Teléfono y fecha de nacimiento.<br>• Correo electrónico y contraseña.<br>• Aceptación de política de datos (Ley 1581). | **Salida:**<br>• Usuario creado en `users` (`rol = paciente`) y perfil en `pacientes`.<br>• Sesión iniciada vía cookie `HttpOnly`.<br>• Redirección a `/paciente/reservar`. | |
| **Descripción:** El sistema deberá permitir el registro público de pacientes validando unicidad de correo y número de documento, fecha de nacimiento anterior al día actual y longitud mínima de contraseña (8 caracteres). | | |
| **Manejo de situaciones anormales:**<br>• Campos inválidos o incompletos: resaltar borde rojo y mostrar mensaje descriptivo en línea.<br>• Correo o documento duplicado: retornar HTTP `422` e impedir el registro.<br>• Error de servidor: mostrar alerta sin perder datos ingresados. | | |
| **Criterios de aceptación:**<br>• El paciente se registra completando todos los campos obligatorios.<br>• No se permiten correos o documentos repetidos en MySQL.<br>• La contraseña se almacena cifrada con hashing seguro (`bcrypt`). | | |

| **Identificador:** RF2 | **Nombre:** Iniciar sesión con selección de perfil y protección contra fuerza bruta | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF1 (Registrar paciente) / RF3 (Cerrar sesión) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `LoginPage.jsx` / `AuthController::login` / `EnsureUserHasRole` | |
| **Entrada:**<br>• Correo electrónico.<br>• Contraseña.<br>• Perfil seleccionado (`paciente`, `profesional`/`medico`, `administrador`). | **Salida:**<br>• Cookie `HttpOnly` cifrada de sesión Laravel.<br>• Objeto de usuario con rol normalizado.<br>• Redirección automática al panel correspondiente (`/paciente/citas`, `/medico/agenda` o `/admin/dashboard`). | |
| **Descripción:** El sistema deberá validar las credenciales ingresadas contra la tabla `users`, verificar que la cuenta esté activa, comprobar que el rol del usuario coincida con el perfil institucional seleccionado, y aplicar control de tasa contra ataques de fuerza bruta. | | |
| **Manejo de situaciones anormales:**<br>• Credenciales inválidas: retornar HTTP `401 Unauthorized` con mensaje de error.<br>• Discrepancia entre perfil seleccionado y rol real: retornar HTTP `403 Forbidden` prohibiendo el acceso cruzado.<br>• Ataque de fuerza bruta (5 fallos consecutivos): bloquear por 60 segundos y retornar HTTP `429 Too Many Requests` con cabecera `Retry-After`.<br>• Cuenta desactivada: retornar HTTP `403` impidiendo el ingreso. | | |
| **Criterios de aceptación:**<br>• Usuario válido accede exclusivamente al panel asignado a su perfil.<br>• Intentos cruzados de perfil son bloqueados con `403`.<br>• Quinto fallo consecutivo activa bloqueo temporal por 60s con `429`.<br>• Toda ruta protegida redirige a `/login` si no existe sesión válida. | | |

| **Identificador:** RF3 | **Nombre:** Cerrar sesión | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF2 (Iniciar sesión) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `Navbar.jsx` / `AuthController::logout` | |
| **Entrada:**<br>• Solicitud de cierre de sesión del usuario autenticado. | **Salida:**<br>• Sesión invalidada y token regenerado en servidor.<br>• Redirección a `/login`. | |
| **Descripción:** El sistema deberá permitir cerrar la sesión activa desde la barra de navegación superior en escritorio y móvil, eliminando la sesión del servidor. | | |
| **Manejo de situaciones anormales:**<br>• Si la sesión ya expiró en servidor, limpiar igualmente el estado del cliente y redirigir a `/login`. | | |
| **Criterios de aceptación:**<br>• Al cerrar sesión, las peticiones posteriores a endpoints privados devuelven `401`.<br>• Se muestra toast informativo de cierre seguro. | | |

| **Identificador:** RF4 | **Nombre:** Consultar especialidades y directorio médico en agendamiento | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF14 (Calendario) / RF16 (Reservar cita) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ReservaPage.jsx` / `CatalogoController` | |
| **Entrada:**<br>• Término de búsqueda en buscador predictivo.<br>• Filtro por especialidad seleccionada. | **Salida:**<br>• Sugerencias predictivas de especialidades y médicos.<br>• Listado filtrado de profesionales activos con tarjeta profesional y consultorio. | |
| **Descripción:** El sistema deberá exponer en el flujo autenticado de reserva y administración el catálogo de especialidades y médicos activos, permitiendo al usuario filtrar y seleccionar el profesional adecuado. | | |
| **Manejo de situaciones anormales:**<br>• Sin coincidencias: mostrar mensaje amigable y botón para restablecer filtros. | | |
| **Criterios de aceptación:**<br>• Solo se muestran especialidades y profesionales activos.<br>• El buscador predictivo responde en tiempo real. | | |

| **Identificador:** RF5 | **Nombre:** Recuperar y restablecer contraseña de acceso | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF2 (Iniciar sesión) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ForgotPasswordPage.jsx` / `ResetPasswordPage.jsx` / `AuthController` | |
| **Entrada:**<br>• Correo electrónico registrado.<br>• Token de un solo uso y nueva contraseña (mínimo 8 caracteres). | **Salida:**<br>• Token almacenado en `password_reset_tokens` con vigencia de 60 minutos.<br>• Contraseña actualizada con hash `bcrypt` y redirección a `/login`. | |
| **Descripción:** El sistema deberá permitir a cualquier perfil recuperar su acceso mediante enlace de restablecimiento de un solo uso, con respaldo directo en pantalla si `MAIL_MAILER=log` o falla la conexión SMTP. | | |
| **Manejo de situaciones anormales:**<br>• Exceso de solicitudes: retornar HTTP `429 Too Many Requests`.<br>• Token expirado o inválido: retornar error descriptivo e impedir el cambio. | | |
| **Criterios de aceptación:**<br>• El usuario puede restablecer su contraseña e iniciar sesión inmediatamente con la nueva clave. | | |

| **Identificador:** RF6 | **Nombre:** Registrar paciente desde administración | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF1 (Registro público) / RF7 (Listar pacientes) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ModalPacienteAdmin.jsx` / `CatalogoController::storePaciente` | |
| **Entrada:**<br>• Nombre, apellido, tipo/número de documento, teléfono, fecha de nacimiento y correo. | **Salida:**<br>• Registro creado en `users` y `pacientes` dentro de `DB::transaction`.<br>• Actualización del listado y métricas del dashboard. | |
| **Descripción:** El administrador podrá dar de alta nuevos pacientes directamente desde el panel administrativo. | | |
| **Manejo de situaciones anormales:**<br>• Usuario sin rol administrador: responder HTTP `403`.<br>• Documento o correo ya existente: responder HTTP `422`. | | |
| **Criterios de aceptación:**<br>• Solo el rol `administrador` puede ejecutar la operación.<br>• Valida unicidad e integridad referencial en MySQL. | | |

| **Identificador:** RF7 | **Nombre:** Consultar listado administrativo de pacientes | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF6 (Registrar paciente Admin) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `DashboardAdminPage.jsx` / `CatalogoController::pacientes` | |
| **Entrada:**<br>• Solicitud autenticada del administrador a `GET /api/pacientes`. | **Salida:**<br>• Tabla con nombre, correo, documento, teléfono, fecha de nacimiento y conteo de citas. | |
| **Descripción:** El sistema deberá permitir al administrador consultar todos los pacientes registrados en la base de datos. | | |
| **Manejo de situaciones anormales:**<br>• Acceso por rol `paciente` o `medico`: bloquear con HTTP `403`. | | |
| **Criterios de aceptación:**<br>• El conteo de citas por paciente refleja las reservas registradas en MySQL. | | |

| **Identificador:** RF8 | **Nombre:** Crear y editar especialidades médicas | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF9 (Activar/desactivar) / RF4 (Catálogo público) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ModalEspecialidadAdmin.jsx` / `CatalogoController` | |
| **Entrada:**<br>• Nombre único, descripción y duración promedio (15, 20, 30, 45 o 60 min). | **Salida:**<br>• Especialidad creada o actualizada en tabla `especialidades`. | |
| **Descripción:** El administrador podrá crear nuevas especialidades médicas y editar la información de las existentes. | | |
| **Manejo de situaciones anormales:**<br>• Nombre duplicado: rechazar con HTTP `422`.<br>• Rol no autorizado: rechazar con HTTP `403`. | | |
| **Criterios de aceptación:**<br>• Las nuevas especialidades quedan disponibles para asociar profesionales y consultar en catálogo. | | |

| **Identificador:** RF9 | **Nombre:** Activar o desactivar especialidades médicas | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF8 (Crear/editar especialidades) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `DashboardAdminPage.jsx` / `CatalogoController::toggleEspecialidad` | |
| **Entrada:**<br>• Identificador de la especialidad. | **Salida:**<br>• Campo `activa` invertido en MySQL y reflejado en UI. | |
| **Descripción:** El administrador podrá habilitar o inhabilitar especialidades sin perder integridad con citas históricas. | | |
| **Manejo de situaciones anormales:**<br>• Especialidad inexistente: retornar HTTP `404`. | | |
| **Criterios de aceptación:**<br>• Especialidades inactivas no se muestran en `GET /api/especialidades` público. | | |

| **Identificador:** RF10 | **Nombre:** Registrar profesionales médicos | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF8 (Especialidades) / RF12 (Horarios) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `DashboardAdminPage.jsx` / `CatalogoController::storeMedico` | |
| **Entrada:**<br>• Nombre, correo institucional, tarjeta profesional, especialidad, consultorio y duración de cita. | **Salida:**<br>• Registros creados en `users`, `medicos`, `horarios_atencion` (Lun-Vie) y `notificaciones`. | |
| **Descripción:** El administrador podrá registrar nuevos médicos asociando su especialidad y generando automáticamente una plantilla inicial de horario semanal. | | |
| **Manejo de situaciones anormales:**<br>• Correo o tarjeta profesional duplicados: responder HTTP `422`.<br>• Usuario no administrador: responder HTTP `403`. | | |
| **Criterios de aceptación:**<br>• El profesional recién creado aparece inmediatamente en el directorio y calendario de reservas. | | |

| **Identificador:** RF11 | **Nombre:** Activar o desactivar profesionales médicos | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF10 (Registrar profesionales) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `DashboardAdminPage.jsx` / `CatalogoController::toggleMedico` | |
| **Entrada:**<br>• Identificador del médico. | **Salida:**<br>• Estado `activo` actualizado en `medicos` y `users`. | |
| **Descripción:** El administrador podrá suspender o reactivar la disponibilidad operativa de un médico en el sistema. | | |
| **Manejo de situaciones anormales:**<br>• Intento de reserva sobre médico inactivo: rechazar con HTTP `409`. | | |
| **Criterios de aceptación:**<br>• Un médico inactivo no se lista en la página pública ni recibe nuevas reservas. | | |

| **Identificador:** RF12 | **Nombre:** Configurar horarios de atención semanal | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF14 (Calendario) / RF15 (Slots) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ModalHorariosMedico.jsx` / `AgendaController` | |
| **Entrada:**<br>• Médico, día de la semana (1-7), hora inicio, hora fin y duración estándar de cita. | **Salida:**<br>• Franja horaria persistida en `horarios_atencion` (o eliminada si se solicita). | |
| **Descripción:** El administrador o el propio médico podrán configurar los bloques semanales de atención verificando que no exista superposición con bloques activos del mismo día. | | |
| **Manejo de situaciones anormales:**<br>• Hora fin menor o igual a hora inicio: rechazar con HTTP `422`.<br>• Superposición con otro horario del mismo día: rechazar con HTTP `409 Conflict`. | | |
| **Criterios de aceptación:**<br>• No se permiten bloques superpuestos en la base de datos.<br>• El cálculo de disponibilidad refleja de inmediato los cambios de horario. | | |

| **Identificador:** RF13 | **Nombre:** Registrar bloqueos de horario | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF15 (Disponibilidad) / RF16 (Reservar cita) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `AgendaController::crearBloqueo` | |
| **Entrada:**<br>• Médico, `fecha_hora_inicio`, `fecha_hora_fin`, tipo (`descanso`, `vacaciones`, `incapacidad`, `administrativo`) y motivo. | **Salida:**<br>• Registro en tabla `bloqueos_horario`. | |
| **Descripción:** El sistema deberá permitir registrar excepciones temporales que bloqueen franjas específicas de atención médica. | | |
| **Manejo de situaciones anormales:**<br>• Médico intentando bloquear agenda ajena: rechazar con HTTP `403`. | | |
| **Criterios de aceptación:**<br>• Las franjas cubiertas por un bloqueo aparecen no disponibles (`Bloqueado`) y no pueden reservarse. | | |

| **Identificador:** RF14 | **Nombre:** Generar calendario de días hábiles y selección por mini calendario interactivo | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF12 (Horarios) / RF15 (Slots) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `SelectorSlots.jsx` / `MiniCalendarioDesplegable.jsx` / `AgendaDisponibilidadService::generarCalendario` | |
| **Entrada:**<br>• Identificador del médico, proyección de días hábiles y/o interacción con el mini calendario desplegable. | **Salida:**<br>• Carrusel rápido de días hábiles (`iso`, `dayName`, `dayNum`, `monthShort`, `total_slots`, `slots_libres`).<br>• Desplegable mensual interactivo con navegación entre meses y selección de día exacto. | |
| **Descripción:** El sistema deberá exponer la disponibilidad semanal del profesional mediante un carrusel de accesos rápidos y un mini calendario emergente interactivo que permite elegir cualquier fecha hábil futura del mes o meses posteriores, inhabilitando fechas pasadas. | | |
| **Manejo de situaciones anormales:**<br>• Médico sin jornadas activas: retornar calendario vacío con aviso informativo.<br>• Fechas pasadas en el mini calendario: aparecer deshabilitadas con `cursor-not-allowed` e impedir el clic. | | |
| **Criterios de aceptación:**<br>• El mini calendario permite avanzar y retroceder de mes en español.<br>• Al seleccionar un día en el mini calendario, se actualiza el estado de la fecha y se solicitan inmediatamente los slots a MySQL.<br>• Solo se ofrecen turnos sobre días con jornadas de atención activas. | | |

| **Identificador:** RF15 | **Nombre:** Consultar franjas horarias disponibles | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF14 (Calendario) / RF16 (Reservar cita) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `SelectorSlots.jsx` / `AgendaDisponibilidadService::obtenerSlotsDisponibles` | |
| **Entrada:**<br>• Identificador del médico y fecha en formato `YYYY-MM-DD`. | **Salida:**<br>• Lista ordenada de franjas con estado `libre` (`true`/`false`) y `motivo` (`Disponible`, `Ocupado`, `Bloqueado`, `Pasado`). | |
| **Descripción:** El sistema calculará en el servidor todas las franjas de la fecha según la duración configurada, descontando horas pasadas, bloqueos y citas en estado `programada` o `confirmada`. | | |
| **Manejo de situaciones anormales:**<br>• Fecha con formato inválido: rechazar con HTTP `422`.<br>• Día sin cupos libres: UI sugiere saltar al próximo día hábil con disponibilidad. | | |
| **Criterios de aceptación:**<br>• Ninguna franja pasada o reservada se muestra como disponible.<br>• Franjas de citas canceladas vuelven a quedar libres inmediatamente. | | |

| **Identificador:** RF16 | **Nombre:** Reservar cita médica (anti-solapamiento) | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF15 (Disponibilidad) / RF17 (Voucher) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ReservarCitaPage.jsx` / `CitaController::store` | |
| **Entrada:**<br>• `medico_id`, `especialidad_id`, `fecha_hora_inicio`, `fecha_hora_fin` y `motivo_consulta` (opcional). | **Salida:**<br>• Cita creada con `codigo_reserva` único (`MT-YYYYMM-XXXX`).<br>• Registro de auditoría en `historial_citas` y notificaciones para paciente y médico. | |
| **Descripción:** El sistema deberá registrar la cita dentro de una transacción `DB::transaction` usando bloqueo pesimista `lockForUpdate()` sobre el rango horario del médico para impedir reservas simultáneas. | | |
| **Manejo de situaciones anormales:**<br>• Fecha pasada (`<= now()`): responder HTTP `400`.<br>• Especialidad no corresponde al médico: responder HTTP `400`.<br>• Colisión concurrente o bloqueo de horario: responder HTTP `409 Conflict`. | | |
| **Criterios de aceptación:**<br>• Dos reservas simultáneas para el mismo médico y horario nunca se aprueban ambas: la segunda recibe `409 Conflict`.<br>• El paciente autenticado se toma del servidor, nunca de un parámetro libre del navegador. | | |

| **Identificador:** RF17 | **Nombre:** Emitir voucher y enlace dinámico a WhatsApp Web | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF16 (Reservar cita) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `VoucherConfirmacion.jsx` | |
| **Entrada:**<br>• Objeto de cita recién creada (`201 Created`). | **Salida:**<br>• Tarjeta de confirmación con código único, datos de la cita, botón `window.print()` y URI `https://wa.me/...`. | |
| **Descripción:** Tras completar una reserva, la interfaz mostrará el comprobante oficial con botón verde esmeralda hacia WhatsApp Web precargando los datos de la cita. | | |
| **Manejo de situaciones anormales:**<br>• Datos opcionales vacíos (ej. motivo): mostrar texto estándar sin romper el formato del enlace. | | |
| **Criterios de aceptación:**<br>• El código de reserva y los datos mostrados coinciden con los almacenados en MySQL. | | |

| **Identificador:** RF18 | **Nombre:** Manejo automático de conflicto de concurrencia (Error 409) | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF16 (Reservar cita) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ReservarCitaPage.jsx` / `CitaController::store` | |
| **Entrada:**<br>• Respuesta HTTP `409 Conflict` ante colisión simultánea de reserva. | **Salida:**<br>• Toast de alerta *"El horario seleccionado ya fue tomado por otro paciente. Actualizamos la disponibilidad."* y recarga reactiva de slots. | |
| **Descripción:** Ante una condición de carrera real entre dos pacientes, la interfaz informa el conflicto y refresca la disponibilidad del profesional sin reiniciar la selección de médico. | | |
| **Manejo de situaciones anormales:**<br>• Limpia el turno seleccionado previamente para evitar reenvíos inválidos. | | |
| **Criterios de aceptación:**<br>• La pantalla refresca la disponibilidad sin recargar el navegador. | | |

| **Identificador:** RF19 | **Nombre:** Consultar mis citas (Paciente) | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF20 (Cancelar) / RF21 (Reprogramar) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `MisCitasPage.jsx` / `CitaController::index` | |
| **Entrada:**<br>• Sesión autenticada de paciente. | **Salida:**<br>• Listado separado en pestañas **Programadas** (`programada`, `confirmada`) e **Historial** (`completada`, `cancelada`, `no_asistio`). | |
| **Descripción:** El paciente podrá visualizar exclusivamente sus propias citas con código, profesional, especialidad, consultorio, estado semántico y acciones permitidas. | | |
| **Manejo de situaciones anormales:**<br>• Sin registros en la pestaña: renderizar `EmptyState.jsx` con botón *"Agendar mi primera cita"*. | | |
| **Criterios de aceptación:**<br>• Un paciente nunca recibe citas pertenecientes a otro paciente. | | |

| **Identificador:** RF20 | **Nombre:** Cancelar cita médica (regla de 2 horas) | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF19 (Mis citas) / RF15 (Disponibilidad) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `ModalCancelar.jsx` / `CitaController::cancelar` | |
| **Entrada:**<br>• Identificador de la cita y motivo opcional de cancelación. | **Salida:**<br>• Cita actualizada a `cancelada`, registro en `historial_citas`, notificación y liberación inmediata del horario. | |
| **Descripción:** El paciente puede cancelar una cita programada o confirmada siempre que falten al menos 2 horas (120 minutos) para su inicio. | | |
| **Manejo de situaciones anormales:**<br>• Anticipación $< 2\text{ horas}$: botón deshabilitado en UI con tooltip *"Límite superado: mínimo 2 horas de anticipación"* y rechazo HTTP `400` en servidor.<br>• Cita de otro paciente: rechazar con HTTP `403`. | | |
| **Criterios de aceptación:**<br>• La franja cancelada queda inmediatamente disponible para nuevas reservas. | | |

| **Identificador:** RF21 | **Nombre:** Reprogramar cita médica | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF15 (Disponibilidad) / RF19 (Mis citas) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `ModalReprogramar.jsx` / `CitaController::reprogramar` | |
| **Entrada:**<br>• Identificador de la cita, nueva `fecha_hora_inicio` y `fecha_hora_fin`. | **Salida:**<br>• Fecha y hora actualizadas en `citas`, registro del cambio en `historial_citas` y notificación al paciente. | |
| **Descripción:** El paciente podrá cambiar la fecha y hora de una cita futura ($\ge 2\text{ horas}$ de anticipación) hacia un nuevo slot disponible del mismo profesional dentro de una transacción `lockForUpdate()`. | | |
| **Manejo de situaciones anormales:**<br>• Menos de 2 horas para la cita original o nueva fecha pasada: rechazar con HTTP `400`.<br>• Nuevo horario ocupado o bloqueado: rechazar con HTTP `409 Conflict`.<br>• Cita ajena: rechazar con HTTP `403`. | | |
| **Criterios de aceptación:**<br>• El horario anterior queda libre y el nuevo horario queda reservado atómicamente. | | |

| **Identificador:** RF22 | **Nombre:** Consultar agenda médica por fecha e historial | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF23 (Actualizar estado) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `AgendaMedicoPage.jsx` / `CitaController::index` | |
| **Entrada:**<br>• Sesión autenticada de médico y filtro seleccionado (`Hoy`, fecha específica o `Historial Completo`). | **Salida:**<br>• Listado cronológico de citas del médico con resumen numérico de turnos. | |
| **Descripción:** El profesional médico visualizará únicamente los turnos asignados a su agenda, junto con el documento, teléfono y motivo de consulta de cada paciente. | | |
| **Manejo de situaciones anormales:**<br>• Día sin turnos asignados: mostrar estado vacío con acceso al historial completo. | | |
| **Criterios de aceptación:**<br>• El médico no puede consultar agendas de otros profesionales. | | |

| **Identificador:** RF23 | **Nombre:** Actualizar estado de atención de la cita | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF22 (Agenda médica) | **¿Crítico?** Sí |
| **Prioridad de desarrollo:** Alta | **Documentos de visualización asociados:** `AgendaMedicoPage.jsx` / `CitaController::actualizarEstado` | |
| **Entrada:**<br>• Identificador de la cita y nuevo estado (`completada` o `no_asistio`). | **Salida:**<br>• Cita actualizada a estado final inmutable, registro en `historial_citas` y notificación al paciente. | |
| **Descripción:** El profesional médico podrá marcar cada consulta como atendida o registrar inasistencia al finalizar el turno. | | |
| **Manejo de situaciones anormales:**<br>• Intento de modificar una cita ya cerrada (`completada`, `no_asistio` o `cancelada`): rechazar con HTTP `400`.<br>• Médico intentando modificar cita de otro colega: rechazar con HTTP `403`. | | |
| **Criterios de aceptación:**<br>• Una cita completada bloquea los botones de edición en interfaz y API. | | |

| **Identificador:** RF24 | **Nombre:** Visualizar dashboard administrativo con KPIs | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF25 (Reportes) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `DashboardAdminPage.jsx` / `CitaController::index` | |
| **Entrada:**<br>• Sesión autenticada de administrador. | **Salida:**<br>• Indicadores: Total Pacientes, Médicos Activos, Citas Agendadas, Citas Atendidas y Citas Canceladas. | |
| **Descripción:** El panel administrativo presentará métricas globales actualizadas directamente desde la base de datos MySQL. | | |
| **Manejo de situaciones anormales:**<br>• Acceso por rol distinto a `administrador`: bloquear con vista Error `403`. | | |
| **Criterios de aceptación:**<br>• Las cifras se recalculan automáticamente tras crear médicos, pacientes o actualizar citas. | | |

| **Identificador:** RF25 | **Nombre:** Generar y exportar reportes filtrados de citas | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF24 (Dashboard) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `DashboardAdminPage.jsx` / `CitaController::reportes` | |
| **Entrada:**<br>• Filtros opcionales: `fecha_desde`, `fecha_hasta`, `medico_id`, `estado`. | **Salida:**<br>• Resumen numérico por estado, tabla de citas filtradas y descarga de archivo `.csv`. | |
| **Descripción:** El administrador podrá consultar reportes detallados combinando fechas, profesional y estado, y exportarlos en formato CSV. | | |
| **Manejo de situaciones anormales:**<br>• Sin coincidencias: mostrar resumen en ceros y mensaje de tabla vacía; deshabilitar exportación CSV. | | |
| **Criterios de aceptación:**<br>• Los totales coinciden con los registros devueltos por MySQL. | | |

| **Identificador:** RF26 | **Nombre:** Consultar y marcar notificaciones internas | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RF16 / RF20 / RF21 / RF23 | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `Navbar.jsx` / `NotificacionController` | |
| **Entrada:**<br>• Sesión autenticada del usuario. | **Salida:**<br>• Listado de notificaciones recientes y actualización de estado `leida = true`. | |
| **Descripción:** El sistema almacenará avisos internos ante eventos de reserva, cancelación, reprogramación o atención, mostrándolos en la campana del encabezado. | | |
| **Manejo de situaciones anormales:**<br>• Usuario sin notificaciones: mostrar bandeja vacía sin errores. | | |
| **Criterios de aceptación:**<br>• El contador rojo/verde de no leídas disminuye a cero al abrir la bandeja. | | |

| **Identificador:** RF27 | **Nombre:** Alternar y persistir modo visual claro / modo oscuro universal | |
| :--- | :--- | :--- |
| **Tipo:** Necesario | **Requerimiento relacionado:** RNF-02 (Usabilidad y Accesibilidad) / RF2 (Login) | **¿Crítico?** No |
| **Prioridad de desarrollo:** Media | **Documentos de visualización asociados:** `ThemeToggle.jsx` / `ThemeContext.jsx` / `tailwind.config.js` | |
| **Entrada:**<br>• Interacción del usuario con el botón/switch de modo visual en cualquier pantalla. | **Salida:**<br>• Conmutación reactiva de estilos claros y oscuros en la interfaz.<br>• Actualización del valor `'light'` o `'dark'` en `localStorage ('mediturno_theme')`. | |
| **Descripción:** El sistema ofrecerá un conmutador de tema visual accesible para todos los roles (Paciente, Médico, Administrador) y visitantes en el Gatekeeper, adaptando paleta, contrastes y fondos sin recargar la aplicación ni alterar datos de sesión. | | |
| **Manejo de situaciones anormales:**<br>• Si `localStorage` no está disponible o está bloqueado: aplicar el tema en memoria durante la sesión activa y consultar `window.matchMedia('(prefers-color-scheme: dark)')`. | | |
| **Criterios de aceptación:**<br>• El cambio de tema es instantáneo y se mantiene al navegar entre rutas o volver a entrar al sitio.<br>• Los colores de texto, botones, tablas y estados cumplen con una relación de contraste accesible mínima de 4.5:1. | | |

---

### 3.4. Requerimientos no Funcionales

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-01 | **Nombre:** Velocidad de carga y respuesta | **Grado de necesidad:** Alta |
| **Descripción:** Rendimiento óptimo de carga de vistas y consulta de disponibilidad. | | |
| **Detalle:** El sistema deberá renderizar las vistas principales y responder a las consultas de calendarios y slots disponibles en un tiempo menor a 3 segundos bajo condiciones normales de red y prueba. | | |
| **Efecto Colateral:** Requiere índices compuestos en MySQL (`idx_cita_disponibilidad`, `idx_bloqueo_medico_rango`) y compilación optimizada con Vite. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-02 | **Nombre:** Usabilidad, Accesibilidad y Ergonomía Visual (Modo Oscuro) | **Grado de necesidad:** Alta |
| **Descripción:** Facilidad de uso, ergonomía visual y accesibilidad cromática para pacientes, médicos y administradores. | | |
| **Detalle:** La interfaz seguirá una jerarquía visual 60-30-10 clara, validaciones en línea por campo, esqueletos de carga (`SkeletonLoader`), estados vacíos orientados a la acción (`EmptyState`) y soporte dual de Modo Claro y Modo Oscuro persistente (Seed Dark). El contraste cromático se mantendrá por encima de 4.5:1 (conforme a las directrices WCAG 2.1 AA) en textos, formularios y badges de estado para mitigar la fatiga visual en jornadas clínicas prolongadas y turnos nocturnos. El agendamiento guiado mediante carrusel y mini calendario desplegable permite completar una reserva en menos de 3 minutos. | | |
| **Efecto Colateral:** Requiere pruebas de usabilidad con usuarios piloto, diseño guiado paso a paso y mantenimiento de variables de color conmutables en Tailwind (`dark:`). | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-03 | **Nombre:** Seguridad de autenticación, sesiones y protección contra fuerza bruta | **Grado de necesidad:** Alta |
| **Descripción:** Protección de credenciales, mitigación de ataques de fuerza bruta y prevención de robo de sesión. | | |
| **Detalle:** Las contraseñas se almacenarán cifradas con algoritmo `bcrypt` (`cost 12`). Las sesiones se gestionarán mediante cookies `HttpOnly` cifradas transportadas con `credentials: 'include'` y protección CSRF. La arquitectura opera como Gatekeeper inicial estricto (ningún dato o catálogo es accesible sin autenticación previa). La API implementa limitador de tasa (`RateLimiter`) que tras 5 intentos fallidos bloquea la IP por 60 segundos con respuesta HTTP `429 Too Many Requests` y cabecera `Retry-After`. | | |
| **Efecto Colateral:** Requiere sincronización del temporizador de bloqueo en la interfaz de usuario y manejo del código HTTP `429`. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-04 | **Nombre:** Autorización estricta por roles (RBAC) y aislamiento de perfiles | **Grado de necesidad:** Alta |
| **Descripción:** Aislamiento total de datos y operaciones entre la tríada de perfiles (**Pacientes**, **Profesionales Médicos**, **Administrador**). | | |
| **Detalle:** Cada endpoint del backend está protegido por el middleware `EnsureUserHasRole` (`role:administrador,profesional,paciente`) y cada ruta de cliente por el componente `ProtectedRoute`. Se prohíbe el cruce de perfiles (un paciente no puede ingresar por la pestaña de profesional ni un profesional como administrador, respondiendo HTTP `403 Forbidden`). Asimismo, un paciente solo puede consultar o modificar sus propias citas y un médico únicamente su agenda asignada. | | |
| **Efecto Colateral:** Requiere verificación de propiedad de recursos en controladores además de las guardas visuales en React. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-05 | **Nombre:** Integridad de datos y control de concurrencia | **Grado de necesidad:** Alta |
| **Descripción:** Prevención total de citas duplicadas o solapadas. | | |
| **Detalle:** Toda reserva y reprogramación deberá ejecutarse en el servidor dentro de una transacción ACID en MySQL con bloqueo pesimista (`lockForUpdate()`), rechazando colisiones simultáneas con código HTTP `409 Conflict`. | | |
| **Efecto Colateral:** Mayor rigor transaccional en repositorios/controladores y manejo explícito del error `409` en la interfaz. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-06 | **Nombre:** Disponibilidad | **Grado de necesidad:** Alta |
| **Descripción:** Acceso continuo al sistema durante pruebas y operación. | | |
| **Detalle:** El sistema deberá ofrecer un endpoint `/api/health` verificable y apuntar a una disponibilidad mínima del 99% en entorno de pruebas programadas. | | |
| **Efecto Colateral:** Requiere monitoreo básico de conectividad entre Laravel y MySQL. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-07 | **Nombre:** Compatibilidad | **Grado de necesidad:** Alta |
| **Descripción:** Funcionamiento uniforme en navegadores web modernos. | | |
| **Detalle:** La aplicación web deberá funcionar correctamente en versiones vigentes de Google Chrome, Mozilla Firefox y Microsoft Edge. | | |
| **Efecto Colateral:** Requiere pruebas cruzadas en distintos navegadores antes de pasar a rama `QA` y `main`. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-08 | **Nombre:** Adaptabilidad (Diseño Responsivo y Componentes Flotantes) | **Grado de necesidad:** Alta |
| **Descripción:** Ajuste visual y de interacción automático a escritorio, tableta y móvil. | | |
| **Detalle:** Todas las pantallas (Landing/Gatekeeper, Reserva, Mis Citas, Agenda Médica y Dashboard Admin) y componentes flotantes interactivos (como el `MiniCalendarioDesplegable`, modales de reprogramación/cancelación y menús de usuario) deberán adaptarse sin desbordamientos horizontales desde resoluciones móviles (375 px) hasta escritorio, contando con soporte para eventos táctiles, teclado (`Escape`) y detección de clics externos para su cierre seguro. | | |
| **Efecto Colateral:** Uso sistemático de rejillas responsivas Tailwind (`sm:`, `md:`, `lg:`), capas modales (`z-50`), `useRef` para click-outside y tablas con desplazamiento horizontal controlado. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-09 | **Nombre:** Mantenibilidad | **Grado de necesidad:** Media |
| **Descripción:** Código modular, organizado por capas y documentado. | | |
| **Detalle:** El backend se separa en Modelos, Controladores API, Servicios (`AgendaDisponibilidadService`), Migraciones y Pruebas; el frontend se organiza en Contextos, Servicios HTTP, Componentes reutilizables y Páginas por rol. | | |
| **Efecto Colateral:** Requiere disciplina en revisiones de código y control de versiones por ramas (`DEV` → `QA` → `main`). | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-10 | **Nombre:** Escalabilidad | **Grado de necesidad:** Media |
| **Descripción:** Capacidad de incorporar nuevos módulos en futuras fases. | | |
| **Detalle:** La arquitectura cliente-servidor API REST y el esquema relacional normalizado en MySQL deberán permitir agregar futuros módulos (recordatorios SMTP, múltiples sedes, exportación PDF) sin reescribir el núcleo transaccional. | | |
| **Efecto Colateral:** Diseño desacoplado de rutas `/api/*` y separación de lógica de negocio en clases `Services`. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-11 | **Nombre:** Privacidad y protección de datos personales | **Grado de necesidad:** Alta |
| **Descripción:** Cumplimiento de principios de la Ley 1581 de 2012 (Colombia). | | |
| **Detalle:** Los formularios de registro solicitan autorización explícita para tratamiento de datos, el pie de página declara el cumplimiento normativo y no se exponen contraseñas, tokens ni datos sensibles en logs o respuestas JSON. En entornos académicos solo se usan datos ficticios. | | |
| **Efecto Colateral:** Uso de campos ocultos (`$hidden`) en modelos Eloquent y sanitización de salidas. | | |

| **MediTurno** | | |
| :--- | :--- | :--- |
| **Código:** RNF-12 | **Nombre:** Trazabilidad y auditoría | **Grado de necesidad:** Media |
| **Descripción:** Registro histórico de cambios de estado en las citas. | | |
| **Detalle:** Toda creación, cancelación, reprogramación o actualización clínica de estado de una cita deberá registrar un evento en `historial_citas` indicando `estado_anterior`, `estado_nuevo`, `usuario_responsable_id` y marca temporal. | | |
| **Efecto Colateral:** Incremento controlado de registros de auditoría vinculados mediante llave foránea con la tabla `citas`. | | |

---

## 4. Plan de Pruebas y Matriz de Trazabilidad

Las pruebas funcionales y de seguridad del sistema están automatizadas mediante **PHPUnit** sobre la base de datos de pruebas `mediturno_test` en MySQL (`backend/tests/Feature/PlanPruebasMvpTest.php`, `AgendaDisponibilidadTest.php`, `CitaTransaccionalTest.php`, `SeguridadAutenticacionTest.php` y `PasswordResetYAvatarTest.php`), complementadas con verificación de frontend en React, cubriendo los 23 casos de prueba críticos del proyecto (`CP-01` a `CP-23`):

| Código | Caso de Prueba | Requerimiento Asociado | Resultado Esperado | Estado |
| :---: | :--- | :---: | :--- | :---: |
| **CP-01** | Registrar un paciente válido | `RF1` / `HU-01` | Paciente creado (`201`) en `users` y `pacientes` | Verificado |
| **CP-01b** | Rechazar registro de menor de edad con Cédula de Ciudadanía (CC) | `RF1` / `HU-01` | Sistema rechaza (`422`) exigiendo Tarjeta de Identidad (TI) | Verificado |
| **CP-01c** | Permitir registro de menor de edad con Tarjeta de Identidad (TI) | `RF1` / `HU-01` | Paciente menor creado (`201`) con tipo de documento `TI` | Verificado |
| **CP-02** | Registrar un correo duplicado | `RF1` / `HU-01` | Sistema rechaza el registro (`422`) | Verificado |
| **CP-03** | Iniciar sesión correctamente | `RF2` / `HU-02` | Acceso autorizado (`200`) y sesión activa | Verificado |
| **CP-04** | Iniciar sesión con contraseña incorrecta | `RF2` / `HU-02` | Acceso rechazado (`401`) | Verificado |
| **CP-05** | Consultar profesionales activos | `RF4` / `HU-04` | Listado de profesionales disponible (`200`) | Verificado |
| **CP-06** | Consultar horarios disponibles y bloqueos | `RF14` / `RF15` | Muestra franjas disponibles y descuenta ocupadas/bloqueadas | Verificado |
| **CP-07** | Reservar una cita disponible | `RF16` / `HU-16` | Cita creada (`201`) con código único `MT-...` | Verificado |
| **CP-08** | Reservar horario ocupado (concurrencia) | `RF16` / `HU-16` | Operación rechazada (`409 Conflict`) | Verificado |
| **CP-09** | Reservar una cita en fecha/hora pasada | `RF16` / `RN-02` | Operación rechazada (`400 Bad Request`) | Verificado |
| **CP-10** | Cancelar una cita ($\ge 2\text{ h}$ y bloqueo $< 2\text{ h}$) | `RF20` / `HU-20` | Cancela y libera slot si $\ge 2\text{ h}$; rechaza `400` si $< 2\text{ h}$ | Verificado |
| **CP-11** | Consultar agenda médica del profesional | `RF22` / `HU-22` | Muestra citas asignadas al médico autenticado | Verificado |
| **CP-12** | Acceder o modificar cita de otro paciente | `RNF-04` / `RF20` | Acceso denegado (`403 Forbidden`) | Verificado |
| **CP-13** | Consultar reportes administrativos filtrados | `RF25` / `HU-25` | Retorna resumen y listado filtrado correcto (`200`) | Verificado |
| **CP-14** | Reprogramar una cita hacia horario libre | `RF21` / `HU-21` | Fecha/hora actualizadas y trazabilidad en `historial_citas` | Verificado |
| **CP-15** | Autenticación válida con selección de perfil para Pacientes, Profesionales y Administrador | `RF2` / `HU-02` | Acceso concedido (`200`) con rol verificado | Verificado |
| **CP-16** | Rechazo por cruce de perfiles no autorizados (ej. paciente intentando perfil profesional) | `RF2` / `RNF-04` | Acceso denegado (`403 Forbidden`) | Verificado |
| **CP-17** | Bloqueo temporal por fuerza bruta tras 5 intentos fallidos consecutivos | `RNF-02` / `RF2` | Bloqueo temporal activado (`429 Too Many Requests` + cabecera `Retry-After`) | Verificado |
| **CP-18** | Segregación estricta de privilegios por perfil en backend (middleware `EnsureUserHasRole`) | `RNF-04` | Denegación `403` a rutas fuera del alcance del perfil | Verificado |
| **CP-19** | Cierre de sesión seguro con destrucción de sesión e invalidación de token | `RNF-02` | Sesión destruida (`200`) y rechazo subsiguiente `401` | Verificado |
| **CP-20** | Alternancia y persistencia de Modo Oscuro Universal en todos los perfiles | `RF27` / `HU-27` / `RNF-02` | Conmuta estilos claros/oscuros (`.dark`), persiste en `localStorage` y mantiene contraste WCAG 2.1 AA | Verificado |
| **CP-21** | Navegación mensual y selección de fecha hábil en Mini Calendario Desplegable | `RF14` / `HU-14` / `RNF-08` | Abre popover, bloquea días pasados, navega entre meses y sincroniza franjas en MySQL al seleccionar | Verificado |
| **CP-22** | Recuperación y restablecimiento de contraseña con token de un solo uso para los 3 perfiles | `RF2` / `RNF-03` | Genera token de 60 min, actualiza clave con `Hash::make`, rechaza reuso del token (`422`) y permite login | Verificado |
| **CP-23** | Subida, validación y restauración de foto de perfil para Pacientes, Profesionales y Admin | `RNF-02` / `RNF-11` | Rechaza formatos inválidos (`422`), guarda imagen en `public/avatars`, expone `avatar_url` y restaura respaldo | Verificado |
| **CP-24** | Enmascaramiento parcial del documento de identidad en API, listados, detalles y CSV | `RNF-11` | Muestra solo primeros 2 caracteres y mitad censurada (`CC 10****456`), sin enviar valor completo ni alterar BD | Verificado |
| **CP-25** | Autoedición de datos personales del paciente con validación, restricción de rol y auditoría | `RNF-04` / `RNF-12` | Rechaza otros roles (`403`), valida regla menor `TI`/`CC` (`422`), actualiza BD y registra en `auditoria_datos_personales` | Verificado |
| **CP-26** | Flujo de permiso previo, notificación en campana, aprobación, rechazo y expiración para edición por administrador | `RNF-11` / `RNF-12` | Bloquea edición sin autorización (`403`), solicita permiso (`201`), habilita edición de un solo uso al aprobar, mantiene bloqueo si rechaza o expira (48 h) con auditoría | Verificado |
