# Carrocerías Graas · Sitio web + Panel de administración

Sitio de **Carrocerías Graas** (Hugo Graas e Hijos S.R.L., Crespo, Entre Ríos), con línea destacada de **furgones térmicos** (`/termicos`) y panel para administrar usados, trabajos entregados, catálogo y datos del sitio.

Desarrollado por **Lell Digital** junto a **Communitypym**.

| Pieza | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) + React 19 + TypeScript |
| Estilos y animación | Tailwind CSS 4 + Motion (intro, carrusel de portada, entradas sutiles al hacer scroll) |
| Base de datos y login | Supabase (Postgres + Auth + Row Level Security) |
| Imágenes y video | Cloudinary (subida firmada directa desde el panel, formato y calidad automáticos) |
| Hosting recomendado | Vercel |

---

## 1. Probarlo en 1 minuto (modo demo)

```bash
npm install
npm run dev
```

Abrí http://localhost:3000. **Sin configurar nada**, el sitio funciona con datos de ejemplo (`src/lib/demo.ts`), así se puede presentar al cliente. El panel (`/admin`) pide la base de datos para poder ingresar.

---

## 2. Supabase (base de datos + usuarios)

1. Creá un proyecto en https://supabase.com (región São Paulo, la más cercana).
2. **SQL Editor → New query**, pegá y ejecutá, en este orden:
   1. `supabase/schema.sql` (tablas, seguridad y permisos)
   2. `supabase/seed.sql` (datos de contacto y catálogo inicial)
3. **Authentication → Sign In / Providers → Email**: dejá Email activado y **desactivá "Allow new users to sign up"**. Así nadie puede crearse una cuenta desde afuera.
4. **Project Settings → API**: copiá `Project URL`, `anon public` y `service_role` al `.env.local` (ver punto 4).

### Crear el usuario administrador

El login es con **usuario y contraseña**. Por detrás, el usuario se convierte en un email interno: `graas` → `graas@graas.com.ar` (el dominio se define en `ADMIN_USER_DOMAIN`).

```bash
npm run create-admin -- graas UnaClaveSegura123 "Hugo"
```

Se pueden crear varios usuarios. Si el usuario ya existe, el comando le cambia la contraseña.

> Alternativa manual: en Supabase, **Authentication → Users → Add user** (email `graas@graas.com.ar`, marcar "Auto confirm"), y después en el SQL Editor:
> `insert into admins (user_id, name) select id, 'Hugo' from auth.users where email = 'graas@graas.com.ar';`

---

## 3. Cloudinary (fotos y videos)

1. Creá una cuenta en https://cloudinary.com (el plan gratuito alcanza para arrancar).
2. **Dashboard → API Keys**: copiá `Cloud name`, `API Key` y `API Secret` al `.env.local`.
3. No hace falta crear "upload presets": el panel firma cada subida desde el servidor y el secreto nunca llega al navegador.

Las imágenes se guardan en carpetas `graas/usados`, `graas/trabajos`, `graas/catalogo` y `graas/sitio`. Al borrar una foto o un ítem en el panel, también se borra de Cloudinary.

---

## 3 bis. Emails de aviso y "Trabajá con nosotros"

Cuando alguien deja una **consulta** o se **postula con su CV**, llega un email a los correos que se configuran en el panel (**Ajustes del sitio**): uno para consultas y otro para postulaciones. Se pueden poner varios separados por coma.

1. Ejecutá `supabase/002-trabaja-con-nosotros.sql` en el SQL Editor (si ya habías corrido `setup-completo.sql` antes; el setup completo nuevo ya lo incluye). Crea la tabla de postulaciones y el bucket privado `cvs` (máximo 8 MB, solo PDF o imagen).
2. **Cuenta que envía los avisos (Gmail, gratis, sin DNS):**
   1. Usá una cuenta de Gmail (puede ser una nueva, ej. `avisos.graas@gmail.com`).
   2. Activá la **verificación en 2 pasos** en https://myaccount.google.com/security.
   3. Creá una **contraseña de aplicación** en https://myaccount.google.com/apppasswords (nombre: "Web Graas"). Google muestra 16 letras.
   4. En Vercel cargá `GMAIL_USER` (ese Gmail) y `GMAIL_APP_PASSWORD` (las 16 letras) y hacé Redeploy.
3. En el panel, **Ajustes del sitio**, poné el email que recibe las consultas y el que recibe las postulaciones (cualquier casilla).

Alternativa: Resend (`RESEND_API_KEY` + `RESEND_FROM`), que requiere verificar el dominio por DNS para enviar a cualquier casilla.

Los CV se suben directo del navegador a Supabase (en Vercel un formulario no puede recibir más de 4,5 MB) y son privados. Si `SUPABASE_SERVICE_ROLE_KEY` está cargada en Vercel, el CV llega **adjunto** al email; si no, el email trae un botón al panel. Los emails traen un botón para responder por WhatsApp y, al contestar el correo, la respuesta le llega directo a quien escribió.

Para las fotos de "Una empresa familiar" y las tarjetas de **Nuestro equipo**, ejecutá también `supabase/003-nosotros-equipo.sql`.

Para poder **subir un logo propio** desde Ajustes, ejecutá `supabase/004-logo.sql`. Si no lo subís, la web usa el logo oficial en vectores (`public/brand/logo-graas.svg`).

## 4. Variables de entorno

Copiá `.env.example` como `.env.local` y completalo:

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL final, ej. `https://graas.com.ar` (SEO, sitemap, Open Graph) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Conexión a Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta (`sb_secret_...`). Para `npm run create-admin` y, en Vercel, para **adjuntar el CV** al email de postulaciones. Nunca con prefijo `NEXT_PUBLIC_`. |
| `ADMIN_USER_DOMAIN` | Dominio que se agrega al usuario del login |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Subida de imágenes |
| `CLOUDINARY_FOLDER` | Carpeta raíz en Cloudinary (por defecto `graas`) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Opcional. Código de verificación de Google Search Console |
| `NEXT_PUBLIC_GA_ID` | Opcional. ID de Google Analytics 4 |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Gmail que envía los avisos de consultas y postulaciones |
| `RESEND_API_KEY` / `RESEND_FROM` | Alternativa a Gmail para los avisos |

---

## 5. Publicar en Vercel

1. Subí el proyecto a un repositorio de GitHub.
2. En https://vercel.com → **Add New → Project** → importá el repo.
3. En **Environment Variables** cargá las del punto 4. `SUPABASE_SERVICE_ROLE_KEY` es opcional: solo hace falta para que el CV llegue adjunto al email.
4. Deploy. Después, en **Settings → Domains**, agregá `graas.com.ar` y `www.graas.com.ar` y apuntá el DNS como indica Vercel.

Cada vez que se guarda algo en el panel, la web se actualiza al instante (no hace falta volver a publicar).

---

## 6. SEO

### Palabra clave principal: "carrocería térmica"
- **`/carrocerias-termicas`**: página principal de la búsqueda, con guía completa, modelos, proceso, preguntas frecuentes y zonas. `/termicos` redirige acá.
- **`/carrocerias-termicas/<ciudad>`**: 16 páginas por ciudad (Entre Ríos, Santa Fe, Corrientes, Buenos Aires), cada una con texto propio, distancia y ruta desde Crespo y preguntas de esa ciudad. Se editan en `src/lib/zonas.ts` (distancias aproximadas: verificarlas).
- **`/guias`**: artículos informativos ("qué es una carrocería térmica", "isotérmica o refrigerada"). Se agregan en `src/lib/guias.ts`.
- **`/llms.txt`**: resumen del sitio para buscadores con IA.
- El plan de acciones fuera del sitio (Google Business, directorios, reseñas, enlaces) está en el documento "Plan SEO: Carrocerías térmicas Graas".

### Ya incluido (funciona aunque Supabase y Cloudinary todavía no estén conectados)
- **Títulos, descripciones y URL canónica únicos** en cada página, con la palabra clave y la zona ("en Entre Ríos", "en Crespo").
- **`/sitemap.xml`** automático (incluye cada carrocería y cada usado, con sus fotos) y **`/robots.txt`** (bloquea `/admin` y `/api`).
- **Datos estructurados (schema.org)**:
  - `AutoBodyShop` + `WebSite` en todo el sitio: nombre, dirección, teléfono, zona de influencia, redes y servicios.
  - `BreadcrumbList` (migas de pan) en todas las páginas internas.
  - `ItemList` en catálogo y usados, `Service` en cada carrocería, `FAQPage` en `/termicos`.
  - `Product` con precio en los usados que muestran precio (Google exige precio para mostrarlos como producto).
- **Imagen para compartir** en WhatsApp y redes generada automáticamente con el título de cada página (`/og?title=...`). Si el ítem tiene foto, se usa la foto.
- **Velocidad**: imágenes optimizadas (WebP/AVIF), tipografía local sin bloqueos, páginas públicas pre-generadas.
- **Un solo H1 por página**, textos alternativos en las fotos, `lang="es-AR"`, manifest e íconos.
- **URL del sitio**: usa `NEXT_PUBLIC_SITE_URL`; si no está cargada, toma el dominio de producción de Vercel o, por defecto, `https://graas.com.ar`.

### Al publicar
1. **Google Search Console** → Agregar propiedad → método **Etiqueta HTML** → copiá el valor de `content` en la variable `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (Vercel → Settings → Environment Variables) y volvé a publicar. Verificá y enviá `https://graas.com.ar/sitemap.xml`. (También sirve el método por **registro DNS**, que no necesita la variable.)
2. **Google Business Profile**: reclamar/optimizar la ficha con el **mismo** nombre, dirección y teléfono que la web, categoría principal "Fabricante de carrocerías", fotos reales y horario.
3. **Google Analytics 4** (opcional): cargá el ID `G-XXXXXXXXXX` en `NEXT_PUBLIC_GA_ID`. Mide visitas y, además, cada clic a WhatsApp, teléfono y email como evento.
4. Unificar nombre, dirección y teléfono en Facebook, Instagram, Páginas Amarillas y Foursquare (hoy hay datos distintos).
5. Pedir reseñas en Google a cada cliente que retira una unidad.
6. Reemplazar las imágenes de ejemplo (`public/demo/`) y cargar fotos reales desde el panel: es lo que más va a mejorar la presencia en Google Imágenes.

## 7. El panel (`/admin`)

| Sección | Qué permite |
|---|---|
| **Inicio** | Resumen, accesos rápidos "Subir un usado" y "Cargar una entrega", últimas consultas |
| **Usados** | Subir unidades con varias fotos (arrastrar o desde el celular), medidas, precio opcional, estado Disponible / Reservado / Vendido, publicar u ocultar |
| **Trabajos entregados** | Galería de unidades entregadas |
| **Catálogo** | Modelos de carrocerías nuevas con ficha propia y SEO |
| **Consultas** | Mensajes del formulario de contacto, con botón para responder por WhatsApp |
| **Postulaciones** | CVs de “Trabajá con nosotros”: ver, descargar, marcar como revisada, responder por WhatsApp |
| **Ajustes del sitio** | Fotos de portada (carrusel, máx. 10), título grande y textos del inicio, teléfonos, WhatsApp, email, dirección, horario, redes y texto "Nosotros" |

Detalles:
- Las fotos pesadas se achican en el navegador antes de subir (rápido desde el celular).
- La primera foto es la portada; se reordenan con flechas o la estrella.
- Seguridad: solo los usuarios de la tabla `admins` pueden editar (lo controla la base de datos con RLS, no solo la interfaz).

---

## 8. Estructura del proyecto

```
src/
  app/
    (site)/            → sitio público: inicio, /termicos (landing principal), /carrocerias, /usados, /trabajos
    admin/             → login y panel (protegido)
    api/cloudinary/    → firma de subidas
    sitemap.ts, robots.ts
  components/
    site/              → intro, portada con carrusel, secciones de térmicos, tarjetas, galería, formulario
    admin/             → formularios, subidor de imágenes, listas
  lib/
    data.ts            → lecturas públicas cacheadas (se invalidan al guardar en el panel)
    admin-data.ts      → lecturas del panel
    catalog.ts         → categorías y servicios (agregar una categoría nueva acá)
    termicos.ts        → textos de la línea térmica: características, rubros, proceso y preguntas frecuentes
    demo.ts            → datos de ejemplo del modo demo
  proxy.ts             → protege /admin y refresca la sesión
supabase/
  schema.sql, seed.sql
scripts/
  create-admin.mjs
```

### Personalizar

- **Colores y tipografía**: `src/app/globals.css` (bloque `@theme`). Negro y amarillo Graas, como el logo. Tipografía Saira (variable): títulos en mayúsculas y ancho extendido como "GRAAS", etiquetas semicondensadas en amarillo como "CARROCERÍAS".
- **Intro de apertura**: `src/components/site/intro.tsx`. Logo sobre fondo negro que se levanta (≈1,4 s). Se ve una vez por sesión, se puede saltar y se desactiva si el usuario prefiere menos movimiento.
- **Portada**: carrusel de hasta 10 fotos y título grande editables desde **Ajustes del sitio**. La primera foto es la que aparece siempre al entrar (recomendado: un furgón térmico); las demás pasan solas cada 6 segundos.
- **Textos de térmicos**: `src/lib/termicos.ts`. Validar con Graas antes de publicar (materiales, alcance del equipo de frío, etc.).

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo en http://localhost:3000 |
| `npm run build` / `npm start` | Compilar y correr en producción |
| `npm run lint` | Revisar el código |
| `npm run create-admin -- <usuario> <clave> "<Nombre>"` | Crear o actualizar un administrador |


## Antibots en los formularios

Consultas y postulaciones tienen varias capas contra bots, sin configurar nada: campo trampa, ficha firmada que se pide al abrir la página, tiempo mínimo de 4 segundos, interacción real, filtro de spam (links, alfabetos raros, palabras típicas) y máximo de envíos por teléfono/email por hora. A los bots se les responde "enviado" pero no se guarda ni se avisa por mail.

Opcional, para cortar del todo: **Cloudflare Turnstile** (gratis, sin tocar DNS). En dash.cloudflare.com → Turnstile → *Add widget*, dominio `graas.com.ar`, modo *Managed*. Cargá en Vercel `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY` y hacé Redeploy.

## Opciones del formulario de consulta

Se editan en **Ajustes → Formulario de consulta**. Requiere correr `supabase/005-opciones-consulta.sql` una vez.
