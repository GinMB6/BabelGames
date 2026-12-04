# Configuración de BabelGames

## Supabase PostgreSQL

1. En un proyecto **nuevo y vacío**, abre **SQL Editor** y ejecuta `database/schema.sql`, `database/seed.sql`, `database/migrations/001_entrega.sql` y `database/migrations/002_metadatos_catalogo.sql`, en ese orden.
2. Si ya usas la base original, haz una copia y prueba sobre ella. Ejecuta únicamente `001_entrega.sql` y `002_metadatos_catalogo.sql`, en orden. La primera migración agrega la tabla de códigos, 19 en total, los identificadores de personal, la visibilidad del catálogo, las columnas de soporte y la auditoría de cambios de estado. La segunda completa los géneros y etiquetas del catálogo inicial relacionándolos por nombre.
3. En **Connect**, copia la URI del **Session pooler** (puerto 5432) en `DATABASE_URL`. Sustituye el marcador por la contraseña de Postgres y codifica como URL sus caracteres reservados. Mantén `sslmode=require`. La API usa PostgreSQL directamente y las tablas quedan con RLS habilitado para evitar acceso público por la Data API. El rol de conexión debe tener los permisos requeridos por la API.
4. Genera `JWT_SECRET_KEY` con `python -c "import secrets; print(secrets.token_urlsafe(48))"` y colócala en el backend.

Los empleados ya activos conservan su contraseña. Para conocer los códigos que asignó la migración, ejecuta como propietario de la base:

```sql
SELECT nombre_usuario, codigo_personal FROM Usuario
WHERE codigo_personal IS NOT NULL ORDER BY id_usuario;
```

## Supabase Storage

1. Crea o reutiliza el bucket público `videojuego` para portadas, banners y capturas de catálogo.
2. Sube archivos por ID. Por ejemplo, `444/portada.webp`, `444/banner.webp`, `444/captura-01.webp`.
3. Copia las URL públicas y guárdalas en **Administración → Catálogo → Ver**. El panel destacado y las tarjetas leen esos recursos. Carga imágenes para al menos tres juegos para llenar el panel.
4. Crea el bucket **privado** `evidencias-reclamo` para los adjuntos de clientes. En el backend define `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` con la clave de servidor legacy `service_role` y `SUPABASE_EVIDENCIAS_BUCKET`. Flask valida la pertenencia del reclamo o el rol del personal antes de servir el archivo.
5. El seed conserva dos URL del proyecto original para el juego 444. Para usar otro proyecto de Supabase, reemplázalas desde el panel. Comprueba desde una ventana privada que abren las direcciones públicas.

[Conexión PostgreSQL de Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres) · [URLs públicas de Storage](https://supabase.com/docs/guides/storage/serving/downloads)

## Brevo

1. En Brevo registra y verifica el remitente. Completa la autenticación del dominio si la consola lo solicita.
2. En la sección de claves de API, genera una clave y añade `BREVO_API_KEY` y `BREVO_SENDER_EMAIL` al `.env` de Flask. El correo debe coincidir con el remitente verificado.
3. Reinicia Flask. Registra un cliente con un correo de prueba bajo tu control. Recibe el código, verifica el registro, cierra sesión y comprueba que el ingreso solicita otro código. Repite con una compra ficticia válida. Revisa el mensaje de confirmación y el comprobante de la compra en **Mi perfil → Mis compras**.
4. En administración crea un usuario de soporte. La invitación contiene su código de personal. En el formulario común de inicio de sesión, ingresa el código de personal y deja la contraseña vacía para el primer acceso. La aplicación envía al correo el código de un solo uso y solicita definir la contraseña.
5. Si el código no llega, revisa spam, los registros transaccionales, remitente, clave y límites de Brevo. Ante un rechazo de Brevo, la compra aprobada conserva su comprobante. La API informa si el envío de confirmación falló.

Los correos se generan desde Flask con la API transaccional de Brevo. Las claves se guardan en el servidor y los códigos vencen a los diez minutos.

[API transaccional de Brevo](https://developers.brevo.com/reference/send-transac-email)

## Render y Vercel

- **Render (backend)**. Raíz `backend`. Build `pip install -r requirements.txt`. Inicio `gunicorn --bind 0.0.0.0:$PORT app:app`. Configura las variables de `backend/.env.example`. Pon la URL de producción de Vercel en `CORS_ORIGINS`, sin ruta ni barra final.
- **Vercel (frontend)**. Raíz `frontend`, framework Vite, build `npm run build`, salida `dist`. Configura `VITE_API_URL` con la URL HTTPS del backend seguida de `/api` y vuelve a desplegar.
- Comprueba que Render responde en `/api` y que la tienda carga los 20 juegos iniciales antes de probar autenticación y compras.
