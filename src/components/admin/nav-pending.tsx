"use client";

import { LoaderCircle } from "lucide-react";
import { useLinkStatus } from "next/link";

/**
 * Va dentro de un <Link>: mientras se abre la página, cambia el ícono por un círculo girando
 * y muestra una barra amarilla arriba de todo.
 */
export function NavPending({ icon }: { icon: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <>
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : icon}
      {pending && (
        <span aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px] overflow-hidden bg-brand/20">
          <span className="admin-progress block h-full w-1/3 bg-brand" />
        </span>
      )}
    </>
  );
}
