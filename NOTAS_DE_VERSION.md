# Versión 0.4.4
- Conexión pública persistente y confirmación de guardado.
- Formularios independientes de registro y recuperación; mensajes de diagnóstico.
- Migraciones automáticas por GitHub Actions y control de publicación.
- Consultar GUIA_044.md para habilitación inicial.

# SITRA v0.4.0
- Instalación PWA: contenido centrado.
- Auditoría: nombres de módulos y acciones conocidas traducidos a español.
- Calculín: libro animado, chatbot local, recorrido, voz seleccionable, ajuste administrativo y Gemini opcional.
- Calculadora flotante: operaciones, descuentos e impuestos.
- Registros: catálogos a partir de datos existentes, altas inline y control de duplicados.
- Integraciones: centro de configuración y diagnóstico de servicios.
- Live Server: configuración de workspace /docs.
- Migración y dos Edge Functions nuevas; publicación inicial manual.
# SITRA v0.4.1
Incluye todas las mejoras de v0.4.0 más:
- Barra inferior flotante móvil de cinco iconos: Inicio, Registros, Notificaciones, Perfil y Menú.
- Logo SITRA alineado a la izquierda y accionable para abrir el lateral en móvil; se elimina hamburguesa superior.
- Badge de notificaciones en barra inferior, opción activa, comportamiento responsive y área segura.
- Calculín y calculadora sobre el dock.
- Aviso extraoficial descartable: cerrar por sesión o no molestar persistente.
- Pruebas unitarias de estructura y preferencias; validación visual real pendiente.
- Escritorio: menú lateral compacto de 68 px, expandible desde el logo o botón inferior; se conserva la preferencia local y el diseño se adapta sin dejar columnas vacías.
- Sincronización manual y actualizaciones: ventana centrada con barra de progreso por etapas reales, mensajes motivacionales y resultado explícito; la sincronización automática permanece silenciosa.

# SITRA v0.4.2
- Se elimina la búsqueda de vendor local inexistente en Live Server (CDN directo). GitHub Actions marca las dependencias empaquetadas.
- Service worker adapta el precache a la distribución.
- Meta mobile-web-app-capable agregada.
- Gestor explica versión base, diferencias entre ZIP completo y patch, limitaciones del modo demo y pasos de actualización.
- No cambia la clave del almacenamiento local ni se borran datos.

# SITRA v0.4.3
- Workflow compatible con dev (rama predeterminada) y main.
- Google OAuth: URLs diferenciadas, callback dinámico, guía dentro de Integraciones.
- Calculadora con teclado físico, Enter, Supr, Backspace y Esc. No captura campos ni modales ajenos.
