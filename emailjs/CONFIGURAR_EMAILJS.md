# Configurar EmailJS — una plantilla para todos los mensajes
Servicio: GmailSITRA / Service ID: service_suq7g5n. No subir claves al repositorio.
1. En Email Templates → Create New Template, elegir editor HTML y pegar el archivo Plantilla_General_SITRA_EmailJS.html.
2. Subject: {{subject}}. To Email: {{to_email}}. From Name: SITRA – Tesorería y Rendición de Cuentas. From Email: usar la cuenta Gmail conectada. Reply To: la cuenta autorizada.
3. Guardar y copiar el Template ID. Ejemplo de test: to_email = tu correo autorizado; nameUser = Carolina; greeting = buenas tardes; subject = SITRA · Notificación de prueba; title = Prueba de funcionamiento; message = Esta es una comunicación de prueba.; date_time = 18/12/2026 16:30; link_url = URL HTTPS de SITRA; action_label = Abrir SITRA.
4. En Account → Security, habilitar llamadas desde aplicaciones no navegador/REST según opciones disponibles. Usar private key exclusivamente como Secret en Supabase. Regenerar las claves expuestas en captura; no enviar la nueva private key por chat.
5. En Supabase Edge Functions → Secrets, establecer:
   EMAILJS_SERVICE_ID=service_suq7g5n
   EMAILJS_TEMPLATE_ID=<Template ID guardado>
   EMAILJS_PUBLIC_KEY=<clave pública vigente>
   EMAILJS_PRIVATE_KEY=<clave privada nueva>
   WORKER_SECRET=<secreto aleatorio largo>
   SITRA_PUBLIC_URL=<URL HTTPS exacta de GitHub Pages>
6. Desplegar notify, función que utiliza una sola plantilla. Configurar Cron para POST autenticado con encabezado x-worker-secret desde Vault cada minuto. No enviar correos desde JS del navegador. El envío se ejecuta mediante Supabase.
7. Opcional para utilizar exactamente la misma plantilla en alta OTP, magiclink, recuperación, invitación y reautenticación: desplegar send-auth-email sin JWT gateway y habilitar Authentication → Hooks → Send Email Hook apuntando a su URL. Copiar el secreto de firma del hook a SEND_EMAIL_HOOK_SECRET (sin exponerlo). La función verifica la firma antes de atender. No activar el hook hasta probar correctamente el envío, la recuperación y la reserva de cuota. Los cambios de email no están soportados en el hook; mantenerlos deshabilitados o implementar sus dobles verificaciones antes del uso. El OTP sigue siendo el decimal nativo de Supabase; no se inventa un código hexadecimal.
8. Desactivar el historial de contenido en EmailJS si se envían códigos o enlaces de autenticación y revisar privacidad, retención y autorización institucional. No registrar códigos en logs. Se recomienda usar el plan gratuito únicamente para pruebas.
9. Saludo en hora de Tucumán: 06:00–11:59 buenos días; 12:00–19:59 buenas tardes; 20:00–05:59 buenas noches. La plantilla comienza con “Hola {{greeting}}, {{nameUser}}:”.
10. El sistema limita aproximadamente 200 intentos en 31 días, incluyendo auth y cola; no conoce el saldo real de EmailJS ni envíos externos. Cada destinatario consume una solicitud. La cuenta gratuita dispone de 200 solicitudes mensuales y 2 plantillas; aquí se usa una sola. Al alcanzar el límite pueden dejar de llegar códigos y recuperaciones, por lo que no utilizar en producción sin monitoreo y reserva de capacidad.
