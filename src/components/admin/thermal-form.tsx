"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveThermalPage } from "@/app/admin/actions";
import type { ThermalContent } from "@/lib/thermal-page";
import { FormFooter } from "./form-footer";
import { ImageUploader } from "./image-uploader";
import { ItemsEditor } from "./items-editor";
import { Field, Help, inputCls, Section } from "./ui";

const SECTIONS = [
  ["encabezado", "Encabezado"],
  ["caracteristicas", "Cómo son"],
  ["rubros", "Rubros"],
  ["modelos", "Modelos"],
  ["guia", "Guía"],
  ["proceso", "Proceso"],
  ["faq", "Preguntas"],
  ["ciudades", "Ciudades"],
  ["cierre", "Formulario y cierre"],
] as const;

function Title({ name, value, help }: { name: string; value: string; help?: string }) {
  return (
    <Field label="Título de la sección" hint="Cada renglón en una línea nueva." help={help}>
      <textarea name={name} rows={2} defaultValue={value} className={inputCls + " font-semibold"} />
    </Field>
  );
}

/** Todo el contenido de graas.com.ar/carrocerias-termicas, en el mismo orden que la página. */
export function ThermalForm({ c }: { c: ThermalContent }) {
  const [state, action] = useActionState(saveThermalPage, null);
  return (
    <form action={action} className="space-y-6">
      <nav aria-label="Secciones" className="sticky top-0 z-10 -mx-1 flex gap-2 overflow-x-auto bg-ink/90 px-1 py-3 backdrop-blur [scrollbar-width:none]">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold text-muted transition hover:border-brand hover:text-brand">
            {label}
          </a>
        ))}
      </nav>

      <div id="encabezado" className="scroll-mt-20">
        <Section
          title="Encabezado"
          description="Lo primero que se ve: título grande, texto de presentación y foto principal."
          help="Es la página más importante para aparecer en Google con “carrocería térmica”. Dejá “Carrocerías térmicas” en el primer renglón del título y nombrá Crespo, Entre Ríos y los rubros en el texto."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <Field label="Título grande" hint="Cada renglón en una línea nueva.">
                <textarea name="title" rows={2} defaultValue={c.title} className={inputCls + " text-lg font-semibold"} />
              </Field>
              <Field label="Texto de presentación">
                <textarea name="intro" rows={5} defaultValue={c.intro} className={inputCls} />
              </Field>
            </div>
            <div>
              <p className="mb-4 flex items-center gap-2 text-sm font-bold">
                Foto principal <Help>Si no subís ninguna, usa la primera foto del primer modelo térmico del catálogo.</Help>
              </p>
              <ImageUploader
                name="image"
                folder="sitio"
                multiple={false}
                label="Subir foto"
                initial={c.image ? [c.image] : []}
                aspect="2/1"
                guide={{ where: "foto grande debajo del título: 2:1 en computadora, 4:3 en el celular.", size: "1920 × 960 px o más, horizontal." }}
                crops={[
                  { label: "Computadora (2:1)", aspect: "2/1" },
                  { label: "Celular (4:3)", aspect: "4/3" },
                ]}
              />
            </div>
          </div>
        </Section>
      </div>

      <div id="caracteristicas" className="scroll-mt-20">
        <Section title="Cómo son nuestros térmicos" description="Características del producto. Las 3 primeras también salen en el inicio, en el bloque de térmicos.">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Title name="features_title" value={c.features_title} />
            <ItemsEditor
              name="features"
              initial={c.features}
              addLabel="Agregar característica"
              fields={[
                { key: "title", label: "Nombre", placeholder: "Ej: Paneles isotérmicos" },
                { key: "text", label: "Explicación corta", rows: 2 },
              ]}
            />
          </div>
        </Section>
      </div>

      <div id="rubros" className="scroll-mt-20">
        <Section title="Para cada rubro" description="Para quién son. Solo se ve en la página principal de térmicos.">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Title name="uses_title" value={c.uses_title} />
            <ItemsEditor
              name="uses"
              initial={c.uses}
              addLabel="Agregar rubro"
              fields={[
                { key: "title", label: "Rubro", placeholder: "Ej: Lácteos" },
                { key: "text", label: "Qué transportan", rows: 2 },
              ]}
            />
          </div>
        </Section>
      </div>

      <div id="modelos" className="scroll-mt-20">
        <Section title="Modelos" description="Los modelos que aparecen acá son los del catálogo con tipo “Térmicas”.">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Title name="models_title" value={c.models_title} />
            <p className="self-center text-sm text-muted">
              Para agregar, cambiar o sacar modelos, andá a{" "}
              <Link href="/admin/catalogo" className="font-semibold text-brand underline-offset-2 hover:underline">
                Catálogo
              </Link>{" "}
              y elegí el tipo “Térmicas”.
            </p>
          </div>
        </Section>
      </div>

      <div id="guia" className="scroll-mt-20">
        <Section
          title="Guía: todo sobre carrocerías térmicas"
          description="Textos que explican el producto. Ayudan mucho a aparecer en Google."
          help="Escribí como le explicarías a un cliente. Para separar párrafos, dejá un renglón en blanco."
        >
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Title name="guide_title" value={c.guide_title} />
            <ItemsEditor
              name="guide"
              initial={c.guide}
              addLabel="Agregar tema"
              fields={[
                { key: "h", label: "Pregunta o tema", placeholder: "Ej: ¿Qué es una carrocería térmica?" },
                { key: "p", label: "Texto", rows: 6, hint: "Renglón en blanco = párrafo nuevo." },
              ]}
            />
          </div>
        </Section>
      </div>

      <div id="proceso" className="scroll-mt-20">
        <Section title="De tu chasis a la ruta" description="Los pasos de trabajo, en orden.">
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Title name="process_title" value={c.process_title} />
            <ItemsEditor
              name="process"
              initial={c.process}
              numbered
              addLabel="Agregar paso"
              max={8}
              fields={[
                { key: "title", label: "Paso", placeholder: "Ej: Relevamos tu chasis" },
                { key: "text", label: "Qué pasa en este paso", rows: 2 },
              ]}
            />
          </div>
        </Section>
      </div>

      <div id="faq" className="scroll-mt-20">
        <Section
          title="Preguntas frecuentes"
          description="Se abren y cierran en la página. Google también las lee y a veces las muestra en los resultados."
          help="En las páginas de cada ciudad se muestran 3 preguntas propias de esa ciudad más la 2.ª, 3.ª y 4.ª de esta lista."
        >
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
            <Title name="faq_title" value={c.faq_title} />
            <ItemsEditor
              name="faq"
              initial={c.faq}
              addLabel="Agregar pregunta"
              fields={[
                { key: "q", label: "Pregunta", placeholder: "Ej: ¿Cuánto tarda la fabricación?" },
                { key: "a", label: "Respuesta", rows: 3 },
              ]}
            />
          </div>
        </Section>
      </div>

      <div id="ciudades" className="scroll-mt-20">
        <Section
          title="Ciudades donde trabajamos"
          description="Pestañas por provincia con un link a la página de cada ciudad."
          help="La lista de ciudades (y sus distancias) es fija porque cada ciudad tiene su propia página para Google. Si querés sumar o sacar una ciudad, pedíselo a quien mantiene la web."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Title name="zones_title" value={c.zones_title} />
            <Field label="Texto">
              <textarea name="zones_text" rows={3} defaultValue={c.zones_text} className={inputCls} />
            </Field>
          </div>
        </Section>
      </div>

      <div id="cierre" className="scroll-mt-20">
        <Section title="Formulario y banda amarilla final" description="El bloque del formulario de consulta y la banda amarilla con el botón de WhatsApp al final.">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              <p className="text-sm font-bold">Formulario</p>
              <Title name="form_title" value={c.form_title} help="En las páginas de cada ciudad dice “Pedí un presupuesto desde (ciudad)”." />
              <Field label="Texto">
                <textarea name="form_text" rows={2} defaultValue={c.form_text} className={inputCls} />
              </Field>
            </div>
            <div className="space-y-5">
              <p className="text-sm font-bold">Banda amarilla</p>
              <Title name="cta_title" value={c.cta_title} />
              <Field label="Texto">
                <textarea name="cta_text" rows={2} defaultValue={c.cta_text} className={inputCls} />
              </Field>
            </div>
          </div>
        </Section>
      </div>

      <FormFooter state={state} backHref="/admin" backLabel="Volver al inicio del panel" viewHref="/carrocerias-termicas" />
    </form>
  );
}
