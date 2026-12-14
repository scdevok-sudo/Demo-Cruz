# Modo demo — Cruz del Sur

Versión de la app que funciona **sin Supabase**: datos inventados, todo en memoria + `localStorage`.
Un solo switch: `VITE_DEMO_MODE=true`. Sin esa variable, la app se comporta como siempre.

## Correr local

```bash
npm install
npm run dev:demo      # http://localhost:5173
npm run build:demo    # genera dist/ (base relativa, router por hash)
npm run preview:demo  # sirve el build
```

`.env.demo` define `VITE_DEMO_MODE=true` y `VITE_BASE=./`. No hace falta ningún `.env` con claves.

## Cómo está armado

| Archivo | Rol |
|---|---|
| `src/lib/supabase.js` | Único punto donde se crea el cliente: en demo devuelve el mock. |
| `src/lib/demo/client.js` | Mock de supabase-js (`from/select/insert/update/delete`, filtros, embeds, `auth`, stubs de `rpc/channel/functions/storage`). |
| `src/lib/demo/seed.js` | Seed determinístico (8 profesionales, 6 especialidades, 42 pacientes, ~130 turnos, excepciones). Fechas relativas a hoy. |
| `src/lib/demo/store.js` | Persistencia en `localStorage` (`cds_demo_db`). Se regenera si cambia el día. |
| `src/lib/demo/DemoBar.jsx` | Barra "Modo demo": cambio de rol, reset y toasts. |

## Roles y credenciales

No hay login real (en la app original `useAuth`/`LoginPage` son placeholders), así que **no hay credenciales**.
La barra inferior permite saltar entre **Paciente** (`/turno`), **Secretaría**, **Profesional** (con selector de profesional) y **Admin**.

## Resetear datos

Botón **Restablecer datos** en la barra (click dos veces para confirmar), o borrar `cds_demo_db` de localStorage.
Los cambios (turnos nuevos, asignaciones, excepciones) persisten entre recargas hasta resetear o hasta el día siguiente.

## Simulado

- Confirmación/aviso por WhatsApp al crear o cambiar el estado de un turno: toast "Demo: … simulada". No se envía nada.
- Auth: sesión demo fija. Fotos: sin foto, se muestran iniciales.
- `/cancelar` y `/login` son placeholders también en la app original.

## Deploy

**Vercel (proyecto propio para la demo):** crear un proyecto nuevo apuntando a este repo (o a la rama `demo`), con
Build Command `npm run build:demo`, Output Directory `dist`, y la variable `VITE_DEMO_MODE=true`. No cargar variables de Supabase.

**GitHub Pages:** subir `dist/` (o publicar con una Action que corra `npm run build:demo`). Como usa `base: ./` y `HashRouter`,
funciona en `https://usuario.github.io/repo/` sin configuración extra.
