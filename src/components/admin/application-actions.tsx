"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Download, Eye, LoaderCircle } from "lucide-react";
import { deleteApplication, getCvUrl, markApplication } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { confirmDialog, removeOptimistic, toast } from "./feedback";

/** Botones para ver/descargar el CV (link temporal) y gestionar la postulación. */
export function ApplicationActions({ id, cvPath, isRead, name }: { id: string; cvPath: string | null; isRead: boolean; name?: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();

  const open = (download: boolean) =>
    start(async () => {
      if (!cvPath) return;
      // Se abre la pestaña antes de esperar al servidor para que el navegador no la bloquee.
      const tab = download ? null : window.open("", "_blank");
      const url = await getCvUrl(cvPath, download);
      if (!url) {
        tab?.close();
        toast("No se pudo abrir el CV. Probá de nuevo.", "error");
        return;
      }
      if (tab) tab.location.href = url;
      else window.location.href = url;
      if (!isRead) {
        await markApplication(id, true);
        router.refresh();
      }
    });

  return (
    <div className={cn("flex flex-wrap gap-2", pending && "opacity-60")}>
      {cvPath && (
        <>
          <button onClick={() => open(false)} className="btn-brand px-4 py-2 text-xs">
            {pending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Eye className="size-3.5" />} Ver CV
          </button>
          <button onClick={() => open(true)} className="btn-ghost px-4 py-2 text-xs">
            <Download className="size-3.5" /> Descargar
          </button>
        </>
      )}
      <button
        onClick={() => start(async () => { await markApplication(id, !isRead); router.refresh(); })}
        className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-muted hover:text-white"
      >
        {isRead ? "Marcar como nueva" : "Marcar como revisada"}
      </button>
      <button
        onClick={async (e) => {
          const el = e.currentTarget;
          const ok = await confirmDialog({ title: `¿Borrar la postulación${name ? ` de ${name}` : ""}?`, body: "También se borra su CV. No se puede deshacer." });
          if (!ok) return;
          const done = await removeOptimistic(el, () => deleteApplication(id), `Postulación borrada${name ? `: ${name}` : ""}`);
          if (done) router.refresh();
        }}
        className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-muted hover:border-red-400 hover:text-red-300"
      >
        Eliminar
      </button>
    </div>
  );
}
