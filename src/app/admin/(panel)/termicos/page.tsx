import { ThermalForm } from "@/components/admin/thermal-form";
import { PageTitle } from "@/components/admin/ui";
import { adminSettings } from "@/lib/admin-data";
import { demoSettings } from "@/lib/demo";
import { thermalContent } from "@/lib/thermal-page";
import type { Settings } from "@/lib/types";

export default async function TermicosAdminPage() {
  const settings = await adminSettings();
  const c = thermalContent({ ...demoSettings, ...(settings ?? {}) } as Settings);
  return (
    <>
      <PageTitle
        title="Carrocerías térmicas"
        description="Todo lo que dice la página graas.com.ar/carrocerias-termicas, en el mismo orden. Lo que dejes vacío vuelve al texto de fábrica."
      />
      <ThermalForm c={c} />
    </>
  );
}
