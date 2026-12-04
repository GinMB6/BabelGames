# BabelGames S.A.C.

Tienda de videojuegos para PC con React, TypeScript y Vite, API REST en Flask y PostgreSQL en Supabase.

| Carpeta | Contenido |
| --- | --- |
| `frontend/` | Tienda, autenticación, carrito, biblioteca, perfil y paneles por rol |
| `backend/` | Rutas Flask, controladores, DAO, servicios y pruebas |
| `database/` | Esquema original, catálogo inicial y migraciones |
| `docs/` | Guía de configuración, requisitos recuperados y verificación |

## Primer arranque

1. Prepara Supabase y Brevo con [la guía de configuración](docs/CONFIGURACION.md).
2. En `backend/`, copia `.env.example` como `.env` y completa las variables. Ejecuta:

   ```bash
   python -m venv .venv
   # macOS y Linux
   source .venv/bin/activate
   # Windows PowerShell: .\.venv\Scripts\Activate.ps1
   python -m pip install -r requirements.txt
   python bootstrap_admin.py "Administración BabelGames" "tu-correo@example.com"
   python app.py
   ```

   Ejecuta `bootstrap_admin.py` una vez en una instalación sin administradores. Inicia sesión con el código impreso y activa la cuenta con el código de Brevo.

3. En otra terminal, dentro de `frontend/`, copia `.env.example` como `.env` y ejecuta:

   ```bash
   npm ci
   npm run dev
   ```

4. Abre [la tienda local](http://localhost:5173).

## Pruebas

Desde `frontend/`, ejecuta `npm ci`, `npm run lint` y `npm run build`. Desde `backend/`, instala `requirements-test.txt` y ejecuta `python -m unittest discover -s tests -v` en Linux con Python 3.12 o en un entorno compatible con los binarios de PostgreSQL incluidos en `pgserver`. Las pruebas crean una base temporal y capturan los correos en memoria.

Para el checkout académico usa `4242 4242 4242 4242` (aprobada) o `4000 0000 0000 0002` (rechazada), con un nombre ficticio, vencimiento futuro y CVV ficticio. La instalación desde biblioteca también es simulada.
