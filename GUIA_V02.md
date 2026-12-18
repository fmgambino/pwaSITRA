# SITRA PWA v0.2.0 — GitHub Pages + Supabase

**Proyecto extraoficial de Tesorería y Rendición de Cuentas. Solo datos ficticios hasta validación institucional y de seguridad.**

## 1. Publicar (una vez, a cargo del responsable técnico)

No instalar Node.js, Python, servidor local, ni extensiones en las PC de los usuarios.

1. Descomprimir el paquete. Crear un repositorio **nuevo** en GitHub, por ejemplo `sitra-pwa`, sin subir planillas reales, respaldos, credenciales ni secretos.
2. Subir al repositorio el contenido del ZIP (incluyendo las carpetas **docs**, **supabase**, **tests** y **.github**). Conservar las carpetas exactamente. Si el repositorio tiene otra rama principal, editar `.github/workflows/pages.yml` para usar esa rama.
3. En el repositorio entrar en **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. En **Actions → Publicar SITRA en GitHub Pages → Run workflow**. La acción también se ejecuta automáticamente al actualizar la rama main. GitHub descarga y empaqueta las dependencias fijadas en versiones; no requiere instalaciones en las computadoras del personal.
5. Esperar la ejecución exitosa y abrir la URL indicada por GitHub Pages, por ejemplo `https://TU-USUARIO.github.io/sitra-pwa/`. Compartir esa URL con el personal.
6. Para una publicación estática alternativa, elegir Source: Deploy from a branch, main, /docs. Este modo utiliza CDN si no hay vendor local, por lo que se recomienda GitHub Actions para el offline completo.

**Importante:** el frontend de GitHub Pages puede ser público incluso si el repositorio no lo es. La protección de información real depende de Supabase, RLS, autenticación, permisos y revisión de seguridad. Nunca incluir archivos XLS reales, bases de datos, claves secretas o service_role en el repositorio.

## 2. Probar sin Supabase (demostración)

- Abrir la URL HTTPS de Pages desde Chrome/Edge, Android o Safari iOS.
- Aceptar términos, ingresar con `demo@sitra.test` / `Demo2026!` (precargados).
- Aparecerá la invitación a instalar:
  - **Instalar ahora**: usa el diálogo nativo si el navegador lo admite; si no, muestra instrucciones específicas. La instalación requiere intervención del usuario.
  - **En otro momento**: no vuelve a aparecer en esa sesión; se ofrece al siguiente inicio de sesión explícito.
  - **No molestar**: se conserva la preferencia en el almacenamiento del navegador para ese origen y subruta; no se ofrece automáticamente. Se puede reactivar manualmente en Sistema → Actualizaciones.
- La app instalada no vuelve a mostrar la invitación si el navegador informa modo standalone o si se registró una instalación completada.
- La demo guarda datos solo en el dispositivo y no los transmite. Cada navegador/perfil tiene su propio conjunto de datos. El usuario de prueba no debe utilizarse para operaciones reales.
- Para comprobar offline, abrir la PWA online una vez, esperar que el service worker termine de almacenar la versión y sus dependencias, luego desactivar internet. Crear, editar o eliminar registros; recargar. Si se eligió dispositivo de confianza, se puede reabrir dentro del límite de sesión. El modo demo no simula sincronización remota.

## 3. Configurar Supabase (una vez, administrador)

1. Crear proyecto de prueba. Ejecutar `supabase/schema.sql` en SQL Editor **solo en proyecto nuevo**. Para un proyecto creado con v0.1, no repetir el esquema completo: revisar migraciones y funciones existentes. No se modificó el esquema en v0.2.
2. En `docs/config.js` modificar los campos:
   ```js
   window.SITRA_CONFIG = {
     supabaseUrl: "https://TU-PROYECTO.supabase.co",
     supabaseKey: "TU_PUBLISHABLE_O_ANON_KEY",
     lan: false,
     version: "0.2.0",
     demo: false,
     offlineHours: 8
   };
   ```
   Usar únicamente la clave **publicable/anon**. NUNCA service_role ni secretos.
3. En Authentication → URL Configuration, registrar la URL HTTPS exacta de GitHub Pages como Site URL y redirect permitido. Habilitar Email y configurar SMTP. Si se desea Google, configurar su proveedor con Client ID y secreto exclusivamente en Supabase, no en el repositorio. El OAuth redirige al mismo enlace de Pages.
4. Crear primera cuenta. El flujo nativo verifica el correo con OTP decimal de seis dígitos y luego define contraseña. En Magic Link email template usar {{ .Token }}. Un OTP hexadecimal personalizado no está incluido.
5. Aprobar manualmente la primera cuenta en SQL Editor:
   ```sql
   update public.sitra_profiles
   set role='SuperAdmin', active=true
   where email='CORREO_DEL_ADMIN_AUTORIZADO';
   ```
   Las cuentas nuevas comienzan inactivas. El SuperAdmin puede aprobarlas y asignar rol desde Usuarios.
6. Subir el nuevo config.js al repositorio. El workflow publica una nueva versión y asigna una clave de caché distinta por commit. Cerrar las ventanas antiguas de la aplicación o usar Sistema → Actualizaciones → Buscar actualización para activar la nueva.
7. Para correo de notificaciones, desplegar y configurar la función de ejemplo `supabase/functions/notify/index.ts`, con RESEND_API_KEY, MAIL_FROM y WORKER_SECRET configurados exclusivamente como secretos del backend. Programar su ejecución periódica desde Supabase Cron con autenticación segura. Sin ello, solo se genera la cola de notificaciones.

## 4. Online y offline

- **Primera autenticación cloud:** siempre requiere acceso a Internet y una cuenta Supabase activa.
- **Sesión offline:** después de una autenticación validada se guarda una sesión local acotada de hasta ocho horas. En la misma pestaña se restaura mientras esté vigente; para reabrir la aplicación más tarde, marcar «Dispositivo de confianza». No hacerlo en PCs compartidas. No se almacena la contraseña en texto plano ni se crea una autenticación offline nueva. Cerrar sesión borra la autorización de reanudación, no la cola pendiente.
- **Trabajo offline:** se guardan registros y operaciones pendientes en almacenamiento local. Los módulos administrativos sensibles se ocultan durante desconexión cloud. La interfaz informa que la sincronización está pendiente.
- **Recuperación:** al retornar Internet, al volver a la ventana y cada ocho segundos, se verifica sesión y perfil activo antes de enviar los cambios. Envía lotes de hasta 100 operaciones con UUID, ID de operación y revisión base. Supabase aplica restricciones únicas y detecta conflictos. Las operaciones confirmadas se retiran de la cola; se puede resolver un conflicto conservando servidor o reintentando local.
- **Otros dispositivos:** cada dispositivo consulta los cambios periódicamente mientras la app está abierta. No promete simultaneidad instantánea ni sincronización mientras está cerrada.
- **Sin Internet entre dispositivos:** una PWA alojada exclusivamente en GitHub Pages no puede sincronizar por sí sola entre varios equipos de una LAN desconectada. Cada equipo trabaja localmente y compara cambios al volver Supabase. Un gateway LAN autenticado sería un componente adicional fuera de esta versión.
- Los datos locales usan almacenamiento web del navegador, no se cifra la caché en reposo. Hay límites de capacidad, se debe exportar/respaldar antes de limpiar almacenamiento y no usar datos de producción sin implementar protección de dispositivo, cifrado, retención, control de sesiones, separación de usuarios, pruebas RLS y aprobación institucional.

## 5. Registros y módulos de la versión inicial

Se mantienen Dashboard, Registros, Usuarios, Roles y Permisos, Perfil, Notificaciones, Sistema y Auditoría. Formulario unificado, estados configurables, selección masiva, búsqueda, paginación, importación XLS/XLSX/CSV, exportación CSV/Excel/PDF. El importador reconoce encabezados y conserva columnas adicionales con identificación de hoja. La estructura exacta del XLS HTC no ha podido validarse; revisar la vista previa y los identificadores antes de importar. No se incluyen datos reales de la planilla.

Las funcionalidades heredadas de auditoría no constituyen un registro forense ni incluyen presencia en tiempo real. El servicio de correo, Google OAuth, SQL y permisos de Supabase requieren configuración y pruebas en el proyecto real.

## 6. Actualizar sin reinstalar

- Editar los archivos en GitHub y hacer commit en main. El workflow ejecuta pruebas y publica docs automáticamente.
- La instalación PWA conserva los datos locales. Una publicación nueva genera un service worker con versión basada en el commit. El usuario puede buscar actualización desde Sistema → Actualizaciones y activar una que esté esperando; si cierra todas las ventanas, el navegador puede activarla automáticamente.
- Para despliegue directo desde rama /docs sin Actions, incrementar manualmente VERSION en docs/sw.js con cada cambio. No mezclar activos de versiones.
- Migraciones de base de datos se gestionan separadamente con revisión y respaldo; jamás incorporar credenciales administrativas a JavaScript.
- Antes de liberar una actualización, verificar migraciones, API, datos locales pendientes y pruebas de permisos.

## 7. Validaciones realizadas

- Sintaxis JavaScript en app, boot, pwa y service worker.
- Verificación del manifiesto relativo y dimensiones de iconos PNG.
- Pruebas unitarias simuladas del ciclo de instalación (posponer, nunca, manual, instalada).
- Prueba de login demo, registro local y restauración acotada de sesión.
- Prueba con Supabase simulado: cola offline, recarga, reconexión, transmisión única y revocación.
- No se realizó despliegue real en GitHub Pages ni conexión al proyecto Supabase del usuario, ya que aún no se proporcionaron. Tampoco se descargaron las librerías externas desde este entorno; GitHub Actions las empaqueta cuando se ejecute. Se requieren pruebas reales en Chrome/Edge/Safari y del envío por email antes de producción.

---
Una idea de C.P. Carolina Juárez López & Desarrollada en conjunto con Ing. Fernando Gambino.
