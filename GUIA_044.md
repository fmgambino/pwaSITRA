# SITRA v0.4.4 — Actualizaciones automáticas y acceso

## 1. Antes de actualizar
- Guardar una copia del proyecto actual y respaldar los datos locales desde Sistema si hay cambios sin sincronizar.
- Conservar una copia segura de la base existente siguiendo el procedimiento de respaldo de Supabase de la cuenta. No sustituir ni borrar tablas.
- Conservar el config.js de producción si ya contiene una clave publicable válida. No copiar ni publicar service_role, sb_secret, claves privadas ni contraseñas.
- Este paquete presupone el esquema SITRA existente del proyecto que ya tiene las tablas sitra_profiles, sitra_items, sitra_ops y sitra_email_queue. No ejecutar schema.sql de nuevo.
- El SQL enviado por Fernando era una descripción del esquema, no un script de instalación.

## 2. Habilitar una sola vez (administrador técnico)
Repositorio: https://github.com/fmgambino/pwaSITRA
Proyecto Supabase: https://ojlmbdudwobmhyhnqaar.supabase.co

1. En GitHub confirmar que la rama de despliegue (dev o main) sea también la rama predeterminada. En Settings → Pages seleccionar GitHub Actions.
2. En Supabase Account → Access Tokens crear un token con los permisos mínimos necesarios para vincular el proyecto. No enviarlo por chat ni por correo.
3. En GitHub → Settings → Secrets and variables → Actions → Secrets → New repository secret:
   - SUPABASE_ACCESS_TOKEN: token de administración generado (no es anon).
   - SUPABASE_DB_PASSWORD: contraseña de la base PostgreSQL del proyecto (no es la contraseña de acceso a SITRA).
4. En la pestaña Variables → New repository variable:
   - SUPABASE_PROJECT_ID: ojlmbdudwobmhyhnqaar
   - SITRA_DB_MIGRATIONS_ENABLED: true
   - SITRA_SUPABASE_PUBLIC_KEY: clave publishable o anon (opcional, recomendada). GitHub Actions generará automáticamente el config.js de producción con esta variable en cada publicación; no hay que editar ni conservar manualmente ese archivo. Nunca usar una clave secreta.
5. Subir el contenido del ZIP (incluida la carpeta oculta .github) al repositorio mediante GitHub o VS Code, conservando el config.js público ya configurado. Nunca subir respaldos con datos reales.
6. En Actions, abrir «Publicar SITRA en GitHub Pages» y revisar la ejecución. La primera ejecución revisa las migraciones pendientes, intenta aplicarlas y luego publica Pages. Si se habilitó después de publicar el ZIP, usar Run workflow en la rama predeterminada.
7. Si el historial remoto tiene identificadores que no coinciden con los archivos, el flujo se detendrá. No usar --include-all ni reparar el historial a ciegas; revisar una sola vez el historial de migraciones y el esquema real. La base existente se conserva.

## 3. Próximas actualizaciones
Las migraciones revisadas se incorporan como archivos SQL nuevos en supabase/migrations/ con identificador único y creciente; no modificar archivos previamente aplicados. GitHub Actions ejecutará solo las pendientes. Una ejecución fallida impide publicar el nuevo frontend. Un cambio sin migraciones no volverá a ejecutar las ya aplicadas. No hay que entrar al SQL Editor ni pegar SQL en cada versión; no se instala Node, Python o Supabase CLI en las PCs administrativas.

El gestor de ZIP dentro de Sistema sigue aceptando únicamente archivos de frontend autorizados. Por seguridad, no se ejecuta SQL arbitrario adjuntado en el navegador. Una versión con cambios de base debe publicarse como commit de código revisado en GitHub; el workflow se encarga automáticamente de la base. El ZIP completo no es un patch instalable desde Sistema. Los cambios de Edge Functions, si existieran, requieren su proceso de despliegue específico; este workflow no los publica. El historial de migraciones está en Supabase y cada ejecución queda registrada en Actions. Los commits de GitHub no crean automáticamente una entrada con el nombre de un SuperAdmin en el historial interno que registra los patches de SITRA.

Migraciones:
- 20261218000001_updates_emailjs.sql: historial y canal de correo (idempotente sobre el esquema previo).
- 20261218000002_calculin.sql: límites de consultas.
- 20261218000003_auth_profiles.sql: creación y recuperación de perfiles faltantes, sin modificar roles existentes ni activar usuarios automáticamente.

## 4. Guardar conexión y probar acceso
1. Abrir el proyecto con Live Server apuntando a docs o desde Pages. En demostración: demo@sitra.test / Demo2026! (solo datos ficticios).
2. Integraciones → Supabase: Project URL y **Publishable key / anon key** del proyecto → Verificar conexión → Guardar y aplicar → confirmar popup.
3. SITRA reinicia con la conexión activa. Esto se guarda por navegador/origen; Live Server y Pages son orígenes distintos.
4. Para todos los dispositivos: antes de guardar y aplicar, usar Generar config.js y publicar ese archivo en docs/config.js. Alternativamente, configurar una sola vez SITRA_SUPABASE_PUBLIC_KEY y SUPABASE_PROJECT_ID en GitHub Variables; el workflow generará automáticamente la configuración en cada publicación.
5. Google OAuth: en Google Cloud, aplicación Web, origen JavaScript https://fmgambino.github.io, URI autorizada https://ojlmbdudwobmhyhnqaar.supabase.co/auth/v1/callback. En Supabase Authentication → URL Configuration, Site URL https://fmgambino.github.io/pwaSITRA/ y Redirect URLs: esa misma URL y http://127.0.0.1:5500/ para pruebas. Si se abre /docs/, agregar esa URL exacta. En Sign In / Providers → Google guardar Client ID y Secret. Mantener comprobaciones de nonce y exigir correo, salvo requisito documentado.
6. Probar Google con un usuario permitido en la pantalla de consentimiento de Google. Si la cuenta Auth es nueva, requerirá activación por el SuperAdmin real desde Usuarios. La cuenta demo no tiene acceso al proyecto real y no puede aprobar usuarios reales. Si aún no existe un SuperAdmin activo, el propietario debe autorizar el usuario inicial una sola vez siguiendo el procedimiento del README.
7. Para alta, aceptar términos, pulsar Crear cuenta, introducir un correo real, usar el código auténtico de Supabase y definir contraseña. El proveedor administra el formato del OTP; no se simula código hexadecimal inseguro en el navegador. La plantilla debe incluir el token (o el hook existente debe estar desplegado). Para recuperar, pulsar Recuperar contraseña e introducir el correo.
8. EmailJS: guardar Service ID y Template ID en Integraciones para conservar referencias; los Secrets de servidor deben estar configurados en Supabase una vez. Rotar la clave privada de EmailJS mostrada en una captura anterior. Verificar el hook de autenticación y la cuota de envío. La confirmación de conexión no prueba que el correo se entregue.
9. Si el navegador queda mal configurado, pulsar Restablecer conexión local en login. No elimina registros.

## 5. Pruebas y límites
Se ejecutaron los tests JavaScript de arranque, interfaz, OAuth/teclado, integraciones, PWA y sincronización simulada. No se realizaron operaciones en el proyecto Supabase real ni se publicó GitHub Pages; hacen falta las credenciales, secretos y configuraciones de tu cuenta. No usar datos reales antes de validar permisos, correos, OAuth, respaldo y migraciones en un entorno de prueba.
