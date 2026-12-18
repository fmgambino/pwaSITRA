# SITRA: actualizar de 0.3.0 a 0.4.2 sin perder datos

## Antes
1. En SITRA 0.3.0, Sistema > Respaldo, descargá el respaldo JSON. Guardalo de forma privada.
2. En VS Code, Stop Live Server. Cerrá las ventanas de SITRA, incluida la PWA instalada (si la hay).
3. Conservá la carpeta anterior como respaldo; no la borres.

## Instalar la versión completa
4. Descomprimí el ZIP completo 0.4.2 en una carpeta nueva. Abrí esa carpeta con VS Code.
5. Si usabas Supabase, conservá tu URL y clave publicable de docs/config.js de la versión anterior; cambiá únicamente la versión a 0.4.2. En modo demo no es necesario configurar nada.
6. Abrí docs/index.html con Live Server. Usá el mismo origen y ruta anteriores: http://127.0.0.1:5500/ . No alternes con localhost, otro puerto ni /docs/.
7. Si seguís viendo v0.3.0, abrí DevTools (F12) > Application > Service Workers > Unregister para el worker de SITRA. Cerrá las otras ventanas de SITRA y recargá la página con Ctrl+F5. No uses Clear site data / Clear storage; borraría datos locales.
8. Iniciá sesión (demo@sitra.test / Demo2026!) y comprobá Sistema > Actualizaciones: versión 0.4.2. Verificá que tus registros estén presentes.

Los datos locales se conservan si el origen, ruta y usuario coinciden. El respaldo es una precaución; el instalador no importa ni sobrescribe registros. El navegador puede pedir instalar la PWA; no hace falta reinstalar para usar el sitio.

## Por qué fallaba el patch
El patch 0.4.1 era incremental de 0.4.0, no de 0.3.0. El gestor 0.3.0 no permite los archivos de Calculín. Además, en modo demostración un patch solo se valida, no reemplaza archivos del servidor Live Server. No intentar cambiar el manifest o quitar protecciones.

## Dependencias
La distribución Live Server carga las bibliotecas del CDN, sin intentar archivos vendor que no existen. Se necesita conexión inicial para disponer de las funciones de esas bibliotecas. GitHub Actions empaqueta las librerías localmente durante el despliegue. El proyecto no requiere Node ni Python en el equipo administrativo. Si el CDN está bloqueado, la demo básica puede abrir pero Excel/PDF y Supabase pueden no estar disponibles.

## Supabase/GitHub
Para actualizar una instalación real de 0.3.0 consultá README.md (sección migración), no reemplaces secretos, ejecutá los cambios SQL correspondientes y publicá las Edge Functions. Seleccioná GitHub Actions para Pages. Un patch remoto requiere una versión base compatible y el backend configurado. No utilices datos administrativos reales hasta validar permisos, sincronización y servicios.
