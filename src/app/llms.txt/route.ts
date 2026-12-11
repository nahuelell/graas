import { config } from "@/lib/config";
import { GUIAS } from "@/lib/guias";
import { ZONAS } from "@/lib/zonas";

/**
 * /llms.txt: resumen del sitio para buscadores con IA (ChatGPT, Gemini, Perplexity, Copilot).
 * Les dice en pocas líneas quién es Graas, qué hace, dónde está y qué páginas leer.
 */
export function GET() {
  const u = config.siteUrl;
  const body = `# Carrocerías Graas

> Fábrica de carrocerías térmicas y metálicas para camiones en Crespo, Entre Ríos, Argentina, desde 1980 (Hugo Graas e Hijos S.R.L.). Fabrica carrocerías térmicas e isotérmicas a medida del chasis, entregadas con certificado para homologar y preparadas para equipo de frío, y hace reparaciones y service en su taller del Parque Industrial de Crespo, sobre la Ruta Nacional 12.

- Ubicación: Santiago Eichhorn 235, Parque Industrial, Crespo, Entre Ríos (a 45 km de Paraná y 70 km de Santa Fe).
- Atiende: toda la provincia de Entre Ríos y clientes de Santa Fe, Corrientes y Buenos Aires.
- Contacto: WhatsApp y formulario en ${u}/#contacto

## Páginas principales
- [Carrocerías térmicas en Entre Ríos](${u}/carrocerias-termicas): qué son, cómo se fabrican, modelos y preguntas frecuentes.
- [Catálogo de carrocerías](${u}/carrocerias)
- [Carrocerías usadas](${u}/usados)
- [Trabajos entregados](${u}/trabajos)

## Carrocerías térmicas por ciudad
${ZONAS.map((z) => `- [Carrocerías térmicas en ${z.ciudad}, ${z.provincia}](${u}/carrocerias-termicas/${z.slug})`).join("\n")}

## Guías
${GUIAS.map((g) => `- [${g.title}](${u}/guias/${g.slug})`).join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
