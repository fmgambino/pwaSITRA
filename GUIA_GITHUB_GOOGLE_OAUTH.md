# SITRA v0.4.3 — GitHub Pages y Google OAuth

## 1. Solucionar 404 en GitHub Pages

En la revisión del repositorio fmgambino/pwaSITRA, encontramos que la rama default es **dev**, que docs/index.html existe en dev y que no existe la rama main. El workflow anterior solo se activaba en main. El paquete 0.4.3 corrige esta discrepancia.

1. Guardá el respaldo de los datos de SITRA. Conservá el config.js actual si ya contiene URL y clave publicable de Supabase; no guardes secretos privados en el repositorio.
2. Abrí https://github.com/fmgambino/pwaSITRA y seleccioná la rama **dev**.
3. Descomprimí esta distribución y subí el contenido a dev, sin crear una carpeta contenedora adicional. Deben quedar docs/index.html, docs/release.json, .github/workflows/pages.yml y tests/ en la raíz del proyecto. Preservá docs/config.js si ya configuraste Supabase; la versión efectiva proviene de release.json.
4. En Settings → Pages → Build and deployment → Source elegí **GitHub Actions**.
5. En la pestaña Actions, seleccioná **Publicar SITRA en GitHub Pages** → Run workflow → dev → Run workflow. Si aparece un entorno de despliegue con restricciones, verificá que permita dev.
6. Esperá el resultado verde de Publish/Deploy; Settings → Pages debe mostrar el sitio publicado. Ingresá a https://fmgambino.github.io/pwaSITRA/ (sin /docs/). Si sigue 404, revisá el job fallido de Actions: no se confirma el despliegue hasta que finalice.
7. Alternativa de diagnóstico si no podés usar Actions: Settings → Pages → Deploy from a branch → dev → /docs → Save. El sitio puede abrir con CDN; para empaquetado offline y actualizaciones automatizadas se recomienda GitHub Actions.
8. Si cargás patches remotos desde SITRA, configurá SITRA_GITHUB_REPO=fmgambino/pwaSITRA y SITRA_GITHUB_BRANCH=dev en Secrets de Supabase. No incluyas el token de GitHub en config.js. El modo demo no publica patches.

## 2. Google Auth Platform (Google Cloud)

NO crees un OAuth App dentro de Supabase. Esa sección sirve para usar Supabase como proveedor OAuth para terceros. Para ingresar a SITRA con una cuenta de Google, Google es el proveedor y Supabase es el intermediario.

1. Abrí https://console.cloud.google.com/ . Creá o elegí un proyecto (por ejemplo SITRA).
2. En Google Auth Platform completá Branding (nombre SITRA, correo de asistencia y contacto válidos). No uses marcas oficiales sin autorización.
3. En Audience elegí External si vas a probar con cuentas Gmail, mantené Testing e incluí los correos de prueba autorizados. Internal solo aplica si corresponde a tu organización Google Workspace. Para publicar fuera de prueba, cumplí los requisitos de branding y verificación de Google.
4. En Data Access seleccioná únicamente los datos básicos de identidad necesarios: openid, email y profile. No solicites acceso a Gmail, Drive ni otros datos.
5. En Clients → Create client → Web application. Nombre: SITRA Web.
6. Authorized JavaScript origins:
   - https://fmgambino.github.io
   - http://127.0.0.1:5500 (solo si Google acepta este origen de desarrollo)
   - http://localhost:5500 si usás ese host.
   Los orígenes no llevan /pwaSITRA/ ni otra ruta. Para el flujo redirigido por Supabase, lo indispensable es el callback siguiente.
7. Authorized redirect URIs: copiá **exactamente** el callback que muestra Supabase en Sign In / Providers → Google. Por la captura, el valor es https://ojlmbdudwobmhyhnqaar.supabase.co/auth/v1/callback . Confirmalo contra el valor del panel. No pongas GitHub Pages en este campo.
8. Create/Save. Copiá Client ID y Client Secret. El Client Secret no se publica en el código ni se incluye en este ZIP.

## 3. Supabase

1. Abrí tu proyecto PWA SITRA. Authentication → Sign In / Providers → Google.
2. Habilitá Google (Enable Google provider). Pegá el Client ID y Client Secret de Google Cloud y guardá. Conservá el callback tal cual aparece.
3. Authentication → URL Configuration. Site URL: https://fmgambino.github.io/pwaSITRA/
4. Redirect URLs → Add URL:
   - https://fmgambino.github.io/pwaSITRA/
   - http://127.0.0.1:5500/
   - http://localhost:5500/ (solo si lo usás)
   - si trabajás con /docs/ en Live Server, agregá exactamente http://127.0.0.1:5500/docs/ .
   No agregues comodines globales; guardá los cambios.
5. En SITRA (modo demo) → Integraciones, copiá Project URL y clave publishable o anon desde Supabase. Verificar conexión debe indicar Google habilitado. Generá config.js; subilo a docs/config.js y volvé a publicar. El archivo entregado tiene URL sugerida según tu captura y clave vacía; sigue en modo demo.
6. Si Supabase aún no tiene las tablas de SITRA, ejecutá schema.sql y migraciones según README.md. Si ya las tiene, no ejecutes otra vez el esquema completo. Google no asigna SuperAdmin por sí solo. Las nuevas cuentas tienen rol Contable e inactivas hasta aprobación.
7. Iniciá sesión desde la URL publicada, aceptá términos y seleccioná Google. Usá uno de los Test users. Si el login de Google es correcto pero SITRA indica cuenta pendiente, el administrador debe habilitar el perfil. Para el primer SuperAdmin, consultá la guía de instalación SQL y validá la identidad antes de darle rol.
8. En la aplicación publicada, evitá usar el login demo con datos reales. El modo demo y Supabase tienen almacenamiento separado.

## 4. Solución de problemas

- redirect_uri_mismatch de Google: revisar en Google Clients el callback exacto de Supabase, no la URL final de la PWA.
- Regresa a otra página o a localhost: ajustar Site URL y permitir exactamente el retorno actual en Supabase.
- Access blocked: revisar Audience y Test users en Google.
- Proveedor no habilitado: verificar Google en Authentication → Sign In / Providers.
- Si la PWA instalada sigue mostrando una versión anterior, Sistema → Actualizaciones → Buscar actualización. En Live Server también podés desregistrar únicamente el Service Worker y recargar. No uses Clear site data.
- Calculadora: al abrirla en PC, teclado principal o numérico (0–9, +, -, *, /, coma/punto); Enter/= calcula; C/Supr limpia; Backspace borra; Esc cierra. El teclado no se captura fuera de la calculadora cuando se escribe en formularios o modales.

## Documentación oficial
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
https://supabase.com/docs/guides/auth/social-sign-in/auth-google
https://supabase.com/docs/guides/auth/redirect-urls

No se modificaron directamente las configuraciones remotas de GitHub Pages ni Google/Supabase. Las pruebas automatizadas verifican URLs, controles de teclado y flujo local simulado; el despliegue y autenticación real requieren tu configuración.
