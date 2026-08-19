# Meety

Este proyecto busca crear una alternativa open-source para videollamadas con enfoque en desarrolladores de software, permite compartir distintos recursos, por ejemplo un editor de código embebido y pizarra avanzada para esquemas complejos

## Stack tecnlógico

El proyecto base usa Angular con SSR y Tailwind CSS para estilos dinámicos. Las librerías cambian, asi que no se documentarán hasta tener una versión estable

## Contenido

El proyecto cuenta con las siguientes secciones:

### Navbar

Barra de navegación, por defecto sin una sesión se renderiza el icono del home y la opción de "Ingresar" para iniciar sesión o registrarse

### Home
Pantalla principal dinámica, en caso de no contar con una sesión activa se renderiza la presentación de la herramienta, con una sesión se renderizará: reuniones del día, calendario básico, resumen de la última reunión y lista de pendientes

### Calendario
Calendario global, permite visualizar y gestionar eventos, tareas, reuniones pendientes (amarillo), reuniones realizadas (verde) y reuniones no realizadas (rojo). Cada reunión es accesible, desplegando un modal con la información de la reunión y distintas opciones, como acceder a la transcripción de la reunión, los documentos compartidos, último borrador de la pizarra y último estado del editor de código y archivos creados. Todo es descargable en formato ZIP

### Contactos

Permite acceder a todos los contactos guardados para realizar invitaciones individuales o colectivas, crear "grupos de trabajo" y centralizar la vinculación con distintas otras plataformas (Gmail, Slack, WhatsApp, etc).

### Notificaciones



### Perfil