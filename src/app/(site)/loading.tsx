import { GraasWordmark } from "@/components/brand-logo";

/** Se ve al instante mientras se abre cada sección del sitio. */
export default function Loading() {
  return (
    <div className="grid min-h-[80svh] place-items-center bg-paper pt-24" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-5">
        <GraasWordmark className="h-8 w-auto text-white/90 sm:h-10" />
        <div className="h-px w-40 overflow-hidden bg-rule">
          <span className="site-loading block h-full w-1/3 bg-brand" />
        </div>
        <p className="label">Cargando</p>
      </div>
    </div>
  );
}
