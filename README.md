# SITRA 0.4.4

**Guía vigente:** [GUIA_044.md](GUIA_044.md). Incluye automatización de migraciones, guardado de Integraciones y acceso.

# SITRA PWA v0.4.3 — Calculín, Integraciones y navegación móvil

Herramienta extraoficial para pruebas con datos ficticios. No sustituye SIME ni sistemas oficiales. Mantiene GitHub Pages, Supabase, modo offline, gestor de patches y EmailJS de v0.3.

## Probar inmediatamente
1. Descomprimir. Abrir carpeta en VS Code y ejecutar Live Server sobre docs/index.html. Se incluye .vscode/settings.json con root /docs y puerto 5500. También puede abrir http://127.0.0.1:5500/docs/ si Live Server sirve el directorio raíz.
2. Usuario demo@sitra.test, contraseña Demo2026!, aceptar condiciones.
3. Calculín aparece después del inicio de sesión (si se abre la invitación de PWA, espera a que se cierre). La ayuda local no necesita IA externa ni internet. La calculadora es el botón flotante separado.
4. En Sistema → Calculín, el SuperAdmin habilita/deshabilita el personaje completo y, opcionalmente, las consultas IA remotas. No se configuran claves de IA en esta interfaz.
5. En Registros → Nuevo registro: los desplegables reutilizan oficinas, expedientes, observaciones y hoja de origen existentes. El botón Nuevo permite ingresar el valor; se incorpora al catálogo al guardar el registro. Los valores se derivan de los registros visibles no eliminados, sin catálogo independiente. Cancelar no guarda valores. El identificador de expediente continúa siendo único; seleccionar uno existente en un alta no crea un duplicado.
6. Integraciones: solo SuperAdmin. Configurar parámetros, generar config.js, copiar redirect OAuth y verificar servicios. Las claves secretas no se guardan en esta interfaz. El archivo config.js descargado debe publicarse en docs/config.js y actualizar la PWA. No incluir service_role ni claves privadas.

## Calculín
- Personaje libro con anteojos, animaciones de sonrisa, diversión, pensamiento, aburrimiento, sueño y gesto de disgusto.
- Chat local con guía por módulos, reconocimiento de preguntas frecuentes y recorrido que highlights controles representativos; no ejecuta acciones destructivas. Solo incluye los módulos autorizados. Los textos de controles dinámicos se adaptan a lo visible; no todas las combinaciones de formularios, permisos o páginas se recorren automáticamente.
- Voz: Web Speech API local del navegador. Prioriza es-AR y nombres de voces femeninas reconocibles; permite seleccionar una voz española disponible. El acento argentino y género dependen de voces instaladas, navegador y sistema operativo. Si no hay voz argentina, usa español disponible. Activar voz mediante el botón Probar voz o comenzar recorrido. No se incluye motor TTS externo.
- Calculadora: suma, resta, multiplicación y división con precedencia matemática, negativos, coma decimal, descuento porcentual e impuesto porcentual aplicado al importe mostrado. Sin eval. No determina el impuesto legal aplicable.

## IA gratuita opcional
1. Crear API key de Gemini mediante Google AI Studio y elegir un modelo con cuota gratuita **realmente habilitada para tu proyecto y región**. No habilitar facturación si no deseas cargos. No se promete gratuidad ilimitada ni disponibilidad de un modelo determinado.
2. Ejecutar la migración supabase/migrations/20261218000002_calculin.sql. Configurar GEMINI_API_KEY y GEMINI_MODEL exclusivamente en Supabase Edge Functions Secrets. Desplegar calculin e integration-status con verificación JWT activa. No publicar keys privadas.
3. En Sistema → Calculín habilitar asistente y activar "Permitir consultas a Gemini". El usuario marca el consentimiento de consulta externa en el chat. La función comprueba usuario activo, habilitación central, cuota, y solo recibe la pregunta escrita (no registros, correos ni documentos del sistema). Rechaza patrones evidentes de identificadores o datos personales; no es una garantía de anonimización. Usar únicamente dudas de funcionamiento sin información personal o administrativa.
4. Límite propio 10 intentos por usuario y día, 50 del proyecto por día; límites del proveedor pueden ser menores. Se guardan únicamente ID de usuario y fecha del intento, no el texto. Si el proveedor falla, vuelve a la ayuda local. No se ha probado Gemini real ni ejecutado migraciones contra producción.
5. La voz local y el asistente de preguntas frecuentes funcionan sin Supabase en demo. En modo offline de cloud, no se invoca Gemini.

## Actualizar desde 0.3
Esta versión agrega nuevos archivos JS, funciones y migración, por lo que se recomienda **una publicación manual inicial** del paquete completo. Antes, hacer respaldo. Conservar docs/config.js del proyecto actual (URL, anon/publishable key, demo false si corresponde), pero actualizar version a 0.4.3. Subir docs/ y .github/workflows/pages.yml, y los archivos backend. No subir planillas, secretos, respaldos ni datos reales. GitHub Pages → GitHub Actions. GitHub genera la versión cacheada por commit; desde Sistema → Actualizaciones → Buscar actualización o esperar nuevo service worker.

Si Supabase es nuevo, ejecutar esquema base y migraciones en orden. Si ya está configurado v0.3, ejecutar únicamente la migración 20261218000002_calculin.sql; conservar historial, datos, claves y configuración de EmailJS. Si aún no instalaste v0.3, ejecutar además la migración de v0.3, actualizar las funciones updates, notify y send-auth-email conforme GUIA_V03.md. La lista de archivos permitidos en updates fue ampliada a los JS nuevos; desplegar actualización de esa Edge Function.

## Integraciones
- Supabase: valida URL/clave publicable, prueba /auth/v1/settings y descarga config.js para la publicación. No modifica un proyecto activo automáticamente.
- Google: muestra URL de redirección actual y consulta el estado del proveedor vía Supabase; configuración real desde Authentication → Providers y URL Configuration.
- EmailJS: Service ID GmailSITRA, parámetros para crear Secrets, plantilla única conservada en emailjs/. El Template ID, claves vigentes y hook de autenticación requieren configuración.
- Gemini: parámetros y diagnóstico de presencia de Secrets. No se escribe ni revela ningún secreto.
- GitHub: gestor de actualizaciones anterior; token restringido configurado en backend. Diagnóstico informa presencia de Secrets, no conectividad ni envío real.

## Validación
Tests locales: sintaxis JS, manifiesto, iconos, selección de instalación, sesión demo, persistencia/cola/Supabase simulado, cálculo seguro y división cero, ayuda local, catálogos normalizados y traducción de auditoría (incluidos eventos viejos). No se realizó prueba de interfaz visual en navegador real, ni despliegue GitHub/Supabase, voces concretas, envío EmailJS o consulta IA real. Validar en el navegador y servicios del usuario antes de usar datos administrativos.

Pie: Una idea de C.P. Carolina Juárez López & Desarrollada en conjunto con Ing. Fernando Gambino.

## Navegación móvil v0.4.1
En pantallas de hasta 760 px se muestra un menú flotante inferior con cinco botones: Inicio, Registros, Notificaciones (contador), Perfil y Menú. El logo SITRA abre/cierra el menú lateral; se elimina el botón hamburguesa del header. En escritorio el logo y la flecha inferior alternan entre menú completo y compacto de iconos. Se recuerda la preferencia en ese navegador; el contenido y footer se ajustan al ancho disponible y el header conserva el ancho total. El menú lateral cierra al navegar, tocar fondo o Escape. Calculín y calculadora permanecen por encima de la barra inferior; se respeta el área segura del dispositivo. En escritorio no aparece la barra inferior.
El aviso amarillo extraoficial tiene una X. Cerrar lo oculta durante la sesión y No molestar conserva la preferencia por usuario/navegador; se puede reactivar desde Sistema → Detalles. La aclaración continúa en los términos de uso.
Si ya instalaste v0.4.0 y configuraste publicación de parches, podés probar el PATCH_SITRA_v0.4.1_Mobile.zip; de v0.3.0 instalar primero el paquete completo v0.4.3, no adjuntar ese patch directamente.

## Progreso de operaciones
Sincronizar manualmente, Buscar actualización y Publicar patch presentan etapas reales, barra y frases motivacionales; la sincronización automática continúa sin interrumpir al usuario. La publicación solicitada no equivale a despliegue confirmado. Los porcentajes representan etapas, no bytes transferidos.

## Corrección v0.4.2
Live Server carga directamente las bibliotecas CDN, sin solicitar rutas vendor inexistentes. GitHub Actions prepara las bibliotecas y marca vendorLocal en release.json. Primera carga local requiere internet para funciones dependientes de esas librerías. El modo demostración no instala patches en archivos del proyecto; solo registra pruebas. Ver ACTUALIZAR_DESDE_030.md.

## Actualización v0.4.3
GitHub Pages usa la rama predeterminada dev del repositorio fmgambino/pwaSITRA (workflow dev/main), la calculadora admite teclado físico, Integraciones muestra las URLs OAuth correctas. Ver GUIA_GITHUB_GOOGLE_OAUTH.md.
