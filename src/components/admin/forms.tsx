"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ExternalLink } from "lucide-react";
import { saveProduct, saveSettings, saveTrabajo, saveUsado, type FormState } from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/catalog";
import type { Product, Settings, Trabajo, Usado } from "@/lib/types";
import { BrandLogo } from "@/components/brand-logo";
import { ImageUploader } from "./image-uploader";
import { OptionsEditor } from "./options-editor";
import { SpecsEditor } from "./specs-editor";
import { TeamEditor } from "./team-editor";
import { Field, FormMessage, inputCls, Section, SubmitButton, Toggle } from "./ui";

function CategorySelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <select name="category" defaultValue={defaultValue ?? "baranda-volcable"} className={inputCls}>
      {CATEGORIES.map((c) => (
        <option key={c.slug} value={c.slug}>{c.name}</option>
      ))}
    </select>
  );
}

function FormFooter({ state, viewHref }: { state: FormState; viewHref?: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 border-t border-line bg-ink/90 px-1 py-4 backdrop-blur">
      <SubmitButton />
      {viewHref && (
        <Link href={viewHref} target="_blank" className="btn-ghost py-3.5">
          Ver en la web <ExternalLink className="size-4" />
        </Link>
      )}
      <div className="w-full sm:w-auto sm:flex-1">
        <FormMessage state={state} />
      </div>
    </div>
  );
}

// ── Usado ────────────────────────────────────────────────────────────────────
export function UsadoForm({ usado }: { usado?: Usado | null }) {
  const [state, action] = useActionState(saveUsado, null);
  return (
    <form action={action} className="space-y-6">
      {usado && <input type="hidden" name="id" value={usado.id} />}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Section title="Fotos" description="Subí varias fotos. La primera es la portada.">
            <ImageUploader
              name="images"
              folder="usados"
              initial={usado?.images ?? []}
              aspect="4/3"
              guide={{ where: "tarjeta del listado de Usados y galería de la unidad (recorte 4:3, horizontal).", size: "1600 × 1200 px o más, horizontal." }}
              crops={[{ label: "Tarjeta y galería (4:3)", aspect: "4/3" }]}
            />
          </Section>
          <Section title="Datos de la unidad">
            <Field label="Título *"><input name="title" required defaultValue={usado?.title} placeholder="Ej: Baranda volcable 5,40 m" className={inputCls} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tipo"><CategorySelect defaultValue={usado?.category} /></Field>
              <Field label="Año"><input name="year" type="number" min={1950} max={2100} defaultValue={usado?.year ?? ""} className={inputCls} /></Field>
            </div>
            <Field label="Resumen" hint="Una línea que aparece en la tarjeta."><input name="summary" defaultValue={usado?.summary ?? ""} className={inputCls} /></Field>
            <Field label="Descripción"><textarea name="description" rows={5} defaultValue={usado?.description ?? ""} className={inputCls} /></Field>
          </Section>
          <Section title="Características" description="Medidas, chasis, estado, accesorios...">
            <SpecsEditor name="specs" initial={usado?.specs} />
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Estado y precio">
            <Field label="Estado">
              <select name="status" defaultValue={usado?.status ?? "disponible"} className={inputCls}>
                <option value="disponible">Disponible</option>
                <option value="reservado">Reservado</option>
                <option value="vendido">Vendido</option>
              </select>
            </Field>
            <Field label="Precio (ARS)" hint="Opcional. Si no se muestra, dice “Consultar”.">
              <input name="price" inputMode="numeric" defaultValue={usado?.price ?? ""} placeholder="Ej: 8500000" className={inputCls} />
            </Field>
            <Toggle name="show_price" defaultChecked={usado?.show_price ?? false} label="Mostrar precio en la web" />
          </Section>
          <Section title="Publicación">
            <Toggle name="published" defaultChecked={usado?.published ?? true} label="Publicado" hint="Si lo apagás, no se ve en la web." />
            <Toggle name="featured" defaultChecked={usado?.featured ?? false} label="Destacado" hint="Aparece primero en el inicio." />
            <Field label="Orden" hint="Menor número = aparece antes."><input name="sort" type="number" defaultValue={usado?.sort ?? 0} className={inputCls} /></Field>
            <Field label="URL" hint="Se genera sola a partir del título."><input name="slug" defaultValue={usado?.slug ?? ""} placeholder="baranda-volcable-5-40" className={inputCls} /></Field>
          </Section>
        </div>
      </div>
      <FormFooter state={state} viewHref={usado ? `/usados/${usado.slug}` : undefined} />
    </form>
  );
}

// ── Producto del catálogo ────────────────────────────────────────────────────
export function ProductForm({ product }: { product?: Product | null }) {
  const [state, action] = useActionState(saveProduct, null);
  return (
    <form action={action} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Section title="Fotos (hasta 5)" description="En la web pasan solas, una detrás de otra. La primera es la portada.">
            <ImageUploader
              name="images"
              folder="catalogo"
              max={5}
              initial={product?.images ?? []}
              aspect="4/3"
              guide={{ where: "tarjeta del catálogo y galería del modelo (4:3). La 1.ª de un térmico también va de banner en la página de térmicos (2:1).", size: "1600 × 1200 px o más, horizontal." }}
              crops={[
                { label: "Tarjeta y galería (4:3)", aspect: "4/3" },
                { label: "Banner de térmicos en computadora (2:1)", aspect: "2/1" },
              ]}
            />
          </Section>
          <Section title="Contenido">
            <Field label="Nombre *"><input name="title" required defaultValue={product?.title} placeholder="Ej: Furgón térmico" className={inputCls} /></Field>
            <Field label="Tipo"><CategorySelect defaultValue={product?.category} /></Field>
            <Field label="Resumen"><input name="summary" defaultValue={product?.summary ?? ""} className={inputCls} /></Field>
            <Field label="Descripción"><textarea name="description" rows={6} defaultValue={product?.description ?? ""} className={inputCls} /></Field>
          </Section>
          <Section title="Características">
            <SpecsEditor name="specs" initial={product?.specs} />
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Publicación">
            <Toggle name="published" defaultChecked={product?.published ?? true} label="Publicado" />
            <Toggle name="featured" defaultChecked={product?.featured ?? false} label="Destacado en el inicio" />
            <Field label="Orden"><input name="sort" type="number" defaultValue={product?.sort ?? 0} className={inputCls} /></Field>
            <Field label="URL"><input name="slug" defaultValue={product?.slug ?? ""} className={inputCls} /></Field>
          </Section>
          <Section title="Google (SEO)" description="Opcional. Si lo dejás vacío se arma solo.">
            <Field label="Título para Google"><input name="seo_title" maxLength={70} defaultValue={product?.seo_title ?? ""} className={inputCls} /></Field>
            <Field label="Descripción para Google"><textarea name="seo_description" maxLength={160} rows={3} defaultValue={product?.seo_description ?? ""} className={inputCls} /></Field>
          </Section>
        </div>
      </div>
      <FormFooter state={state} viewHref={product ? `/carrocerias/${product.slug}` : undefined} />
    </form>
  );
}

// ── Trabajo entregado ────────────────────────────────────────────────────────
export function TrabajoForm({ trabajo }: { trabajo?: Trabajo | null }) {
  const [state, action] = useActionState(saveTrabajo, null);
  return (
    <form action={action} className="space-y-6">
      {trabajo && <input type="hidden" name="id" value={trabajo.id} />}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Section title="Fotos de la entrega">
            <ImageUploader
              name="images"
              folder="trabajos"
              initial={trabajo?.images ?? []}
              aspect="4/5"
              guide={{ where: "tarjeta de Trabajos entregados (vertical 4:5) y galería (4:3).", size: "1600 × 1200 px o más. Dejá el camión en el centro o usá el encuadre." }}
              crops={[
                { label: "Tarjeta (4:5)", aspect: "4/5" },
                { label: "Galería (4:3)", aspect: "4/3" },
              ]}
            />
          </Section>
          <Section title="Datos">
            <Field label="Título *"><input name="title" required defaultValue={trabajo?.title} placeholder="Ej: Furgón térmico para lácteos" className={inputCls} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tipo"><CategorySelect defaultValue={trabajo?.category} /></Field>
              <Field label="Fecha de entrega"><input name="delivered_at" type="date" defaultValue={trabajo?.delivered_at ?? ""} className={inputCls} /></Field>
            </div>
            <Field label="Cliente" hint="Opcional. Solo si el cliente está de acuerdo."><input name="client" defaultValue={trabajo?.client ?? ""} className={inputCls} /></Field>
            <Field label="Descripción"><textarea name="description" rows={4} defaultValue={trabajo?.description ?? ""} className={inputCls} /></Field>
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Publicación">
            <Toggle name="published" defaultChecked={trabajo?.published ?? true} label="Publicado" />
            <Field label="Orden"><input name="sort" type="number" defaultValue={trabajo?.sort ?? 0} className={inputCls} /></Field>
          </Section>
        </div>
      </div>
      <FormFooter state={state} viewHref={trabajo ? "/trabajos" : undefined} />
    </form>
  );
}

// ── Ajustes del sitio ────────────────────────────────────────────────────────
export function SettingsForm({ settings }: { settings: Settings | null }) {
  const [state, action] = useActionState(saveSettings, null);
  const s = settings;
  return (
    <form action={action} className="space-y-6">
      <Section title="Logo" description="Se usa en el menú, el pie de página y la apertura. Si no subís nada, queda el logo oficial en vectores.">
        <div className="grid items-start gap-6 sm:grid-cols-[1fr_1fr]">
          <ImageUploader
            name="logo"
            folder="sitio"
            multiple={false}
            label="Subir logo"
            accept="image/png,image/svg+xml,image/webp"
            initial={s?.logo ? [s.logo] : []}
            aspect="3/1"
            fit="contain"
            guide={{ where: "menú de arriba, pie de página y apertura del sitio (sobre fondo negro).", size: "PNG o SVG con fondo transparente, horizontal, unos 1200 × 420 px. Letras claras." }}
          />
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.15em] text-muted uppercase">Logo oficial (por defecto)</p>
            <div className="grid aspect-[3/1] place-items-center rounded-xl border border-line bg-[#0d0d0f] p-5">
              <BrandLogo className="h-full w-auto text-[#fff]" />
            </div>
          </div>
        </div>
      </Section>
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Portada" description="Carrusel de fotos de fondo y textos principales del inicio.">
          <Field label="Fotos de portada (máx. 10)" hint="La primera es la que aparece siempre al entrar: poné un furgón térmico. Después pasan solas las que haya cargadas.">
            <ImageUploader
              name="hero_images"
              folder="sitio"
              max={10}
              label="Subir fotos"
              initial={s?.hero_images ?? []}
              aspect="16/9"
              captions
              guide={{ where: "fondo de la pantalla de inicio. En computadora ocupa toda la pantalla (16:9); en el celular se ve en un recuadro 4:3 arriba del título.", size: "1920 × 1080 px, horizontal." }}
              crops={[
                { label: "Computadora (pantalla completa)", aspect: "16/9" },
                { label: "Celular", aspect: "4/3" },
              ]}
            />
          </Field>
          <Field label="Título grande general" hint="Escribí cada renglón en una línea nueva. Se usa en las fotos que no tienen texto propio.">
            <textarea name="hero_title" rows={3} defaultValue={s?.hero_title ?? "Carrocerías\nhechas para\ntrabajar."} className={inputCls + " text-lg font-semibold"} />
          </Field>
          <Field label="Texto superior (chico)"><input name="hero_kicker" defaultValue={s?.hero_kicker ?? ""} className={inputCls} /></Field>
          <Field label="Bajada"><textarea name="hero_subtitle" rows={3} defaultValue={s?.hero_subtitle ?? ""} className={inputCls} /></Field>
          <Field label="Cambia de foto cada" hint="Cada foto puede tener sus propios textos (botón “T” en cada foto). Si no, usa el título, la etiqueta y la bajada de arriba.">
            <select name="hero_interval" defaultValue={String(s?.hero_interval ?? 7)} className={inputCls}>
              {[5, 6, 7, 8, 10, 12, 15].map((n) => (
                <option key={n} value={n}>
                  {n} segundos
                </option>
              ))}
            </select>
          </Field>
        </Section>
        <div className="space-y-6">
          <Section title="Contacto">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Teléfono"><input name="phone" defaultValue={s?.phone ?? ""} className={inputCls} /></Field>
              <Field label="WhatsApp" hint="Con 549 + característica. Ej: 5493434157700"><input name="whatsapp" defaultValue={s?.whatsapp ?? ""} className={inputCls} /></Field>
            </div>
            <Field label="Email"><input name="email" type="email" defaultValue={s?.email ?? ""} className={inputCls} /></Field>
            <Field label="Email que recibe las consultas" hint="Avisos del formulario de contacto. Podés poner varios separados por coma.">
              <input name="notify_email" type="text" inputMode="email" placeholder="ventas@gmail.com" defaultValue={s?.notify_email ?? ""} className={inputCls} />
            </Field>
            <Field label="Email que recibe las postulaciones (CV)" hint="Avisos de “Trabajá con nosotros”. Si lo dejás vacío, van al email de consultas.">
              <input name="jobs_email" type="text" inputMode="email" placeholder="rrhh@gmail.com" defaultValue={s?.jobs_email ?? ""} className={inputCls} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Dirección"><input name="address" defaultValue={s?.address ?? ""} className={inputCls} /></Field>
              <Field label="Ciudad"><input name="city" defaultValue={s?.city ?? ""} className={inputCls} /></Field>
            </div>
            <Field label="Horario"><input name="hours" defaultValue={s?.hours ?? ""} className={inputCls} /></Field>
            <Field label="Búsqueda para el mapa" hint="Como lo escribirías en Google Maps."><input name="maps_query" defaultValue={s?.maps_query ?? ""} className={inputCls} /></Field>
          </Section>
          <Section title="Redes y empresa">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Instagram (URL)"><input name="instagram" defaultValue={s?.instagram ?? ""} className={inputCls} /></Field>
              <Field label="Facebook (URL)"><input name="facebook" defaultValue={s?.facebook ?? ""} className={inputCls} /></Field>
              <Field label="Nombre comercial"><input name="company_name" defaultValue={s?.company_name ?? "Carrocerías Graas"} className={inputCls} /></Field>
              <Field label="Razón social"><input name="legal_name" defaultValue={s?.legal_name ?? ""} className={inputCls} /></Field>
            </div>
            <Field label="Texto “Nosotros”"><textarea name="about" rows={5} defaultValue={s?.about ?? ""} className={inputCls} /></Field>
          </Section>
        </div>
      </div>
      <Section
        title="Formulario de consulta"
        description="Opciones de “Qué necesitás” que eligen los clientes al escribirte. Podés cambiarles el texto, borrarlas, agregar nuevas y ordenarlas."
      >
        <OptionsEditor name="contact_options" initial={s?.contact_options ?? []} />
      </Section>
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="“Una empresa familiar”" description="Fotos de la sección Nosotros. Si cargás varias, pasan solas (hasta 10).">
          <ImageUploader
            name="about_images"
            folder="sitio"
            max={10}
            label="Subir fotos"
            initial={s?.about_images ?? []}
            aspect="4/5"
            guide={{ where: "sección “Una empresa familiar” del inicio: vertical 4:5 en computadora, 4:3 en el celular.", size: "1600 × 1200 px o más. Usá el encuadre para que no se corte lo importante." }}
            crops={[
              { label: "Computadora (4:5)", aspect: "4/5" },
              { label: "Celular (4:3)", aspect: "4/3" },
            ]}
          />
        </Section>
        <Section title="Nuestro equipo" description="Tarjetas con foto, nombre y puesto de la gente que trabaja en Graas. Cargá las que quieras.">
          <TeamEditor name="team" initial={s?.team ?? []} />
        </Section>
      </div>
      <FormFooter state={state} viewHref="/" />
    </form>
  );
}
