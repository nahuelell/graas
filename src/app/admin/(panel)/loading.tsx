import { LoaderCircle } from "lucide-react";

/** Se muestra al instante mientras carga cada sección del panel. */
export default function Loading() {
  return (
    <div className="grid min-h-[55vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4 text-muted">
        <LoaderCircle className="size-8 animate-spin text-brand" />
        <p className="text-sm font-semibold">Cargando…</p>
        <div className="grid w-72 max-w-[80vw] gap-2">
          <span className="h-3 animate-pulse rounded bg-panel-2" />
          <span className="h-3 w-4/5 animate-pulse rounded bg-panel-2 [animation-delay:120ms]" />
          <span className="h-3 w-3/5 animate-pulse rounded bg-panel-2 [animation-delay:240ms]" />
        </div>
      </div>
    </div>
  );
}
