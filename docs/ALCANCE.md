# Requisitos recuperados y verificación

Base utilizada: `BabelGames-main(4).zip`, con su frontend, backend, logo y esquema. El seed se recuperó de `BabelGames_02_datos_iniciales.sql`.

| Área | Implementación |
| --- | --- |
| Tienda | Identidad roja, negra y blanca; panel principal con una tarjeta grande y dos pequeñas; franjas por género y más vendidos; búsqueda, filtros y orden por precio o popularidad |
| Acceso | Formulario común. Cliente por correo; soporte y administración por código de personal. Registro, acceso, activación del personal y compra con verificación por correo |
| Cliente | Carrito, checkout con tarjeta ficticia, adquisición gratis, biblioteca, instalación simulada, perfil, historial, comprobante PDF y reclamos |
| Soporte | Consulta de clientes y sus compras, actualización de reclamos y trazabilidad de estados |
| Administración | Alta de soporte y administradores, edición y visibilidad de juegos, referencias a imágenes, ventas, gráficos y auditoría |
| Recomendaciones | TF-IDF sobre géneros y etiquetas. La biblioteca y sus valoraciones forman el perfil. Similitud coseno y exclusión de juegos propios; popularidad y valoración para desempate y arranque sin historial |
| Diseño del backend | Observer para notificaciones. Una interfaz abstracta permite cambiar el transporte de correo por polimorfismo. Controladores, DAO y servicios conservan sus responsabilidades |

La instalación y el pago siguen el alcance académico del proyecto original. El PDF es un comprobante de la simulación. Las referencias multimedia se gestionan desde el panel y los archivos de imagen se suben a Storage.

Los casos de integración cubren el esquema y seed con PostgreSQL local, catálogo y etiquetado, verificación de un solo uso, roles, compras aprobadas y rechazadas, comprobante restringido al titular, adquisición gratuita, valoración, biblioteca, recomendaciones, reclamos y auditoría. Brevo se sustituye por un observador de prueba. La guía explica cómo validar la entrega real cuando se configure el remitente.

## Resultado de las pruebas de entrega

- `npm run lint` y `npm run build` completaron correctamente.
- Tres casos de integración con PostgreSQL temporal pasaron. Incluyen subida y descarga de evidencias con transporte de Storage simulado y comprobación de acceso denegado para otro cliente.
- Chromium ejecutó el frontend compilado contra Flask y PostgreSQL locales. Se comprobó el catálogo de 20 juegos, filtro por género, segunda página, registro por código, recomendaciones, carrito, confirmación de pago por código y descarga del PDF desde la pantalla de éxito.

Las conexiones al proyecto Supabase y al remitente Brevo del despliegue se validan con las credenciales y los pasos de la guía.
