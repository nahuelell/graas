import Link from "next/link";
import type { MediaAsset } from "@/lib/types";
import { mediaUrl } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";
import { BrandLogo } from "../brand-logo";

/** Logo de la web: el subido desde el panel (si hay) o el oficial en vectores. */
export function SiteLogo({ logo, className }: { logo?: MediaAsset | null; className?: string }) {
  if (logo?.url) {
    const src = /\.svg($|\?)/i.test(logo.url) ? logo.url : mediaUrl(logo, 900);
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Carrocerías Graas" className={cn("w-auto object-contain", className)} />;
  }
  return <BrandLogo className={cn("w-auto text-white", className)} />;
}

export function Logo({
  logo,
  className,
  compact,
  onClick,
}: {
  logo?: MediaAsset | null;
  className?: string;
  compact?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link href="/" onClick={onClick} className={cn("flex items-center", className)} aria-label="Carrocerías Graas, inicio">
      <SiteLogo logo={logo} className={cn("transition-[height] duration-500", compact ? "h-9" : "h-11 sm:h-12")} />
    </Link>
  );
}
