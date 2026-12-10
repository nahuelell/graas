import { CARROCERIAS_PATH, GRAAS_PATH } from "./brand-paths";

/**
 * Logo oficial de Graas en vectores (nítido en cualquier tamaño).
 * "GRAAS" toma el color del texto (currentColor) para servir en fondo claro u oscuro; "CARROCERIAS" va en amarillo.
 */
export function BrandLogo({ className, title = "Carrocerías Graas" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="115 83 716 250" className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d={GRAAS_PATH} />
      <path fill="#FFC21A" d={CARROCERIAS_PATH} />
    </svg>
  );
}

/** Solo la palabra GRAAS (para fondos y animaciones). */
export function GraasWordmark({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="117 85 712 156" className={className} style={style} aria-hidden xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d={GRAAS_PATH} />
    </svg>
  );
}
