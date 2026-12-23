"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crosshair, ImagePlus, LoaderCircle, Ruler, Star, Trash2, Video } from "lucide-react";
import { CaptionFields } from "./caption-editor";
import { FocusEditor, focusStyle, type Crop } from "./focus-editor";
import type { MediaAsset } from "@/lib/types";
import { mediaUrl } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";

type Uploading = { key: string; name: string; progress: number; error?: string };

const MAX_SIDE = 2400;

/** Achica fotos muy pesadas en el navegador antes de subirlas (más rápido desde el celular). */
const CLOUD_MAX = 10 * 1024 * 1024; // límite de Cloudinary (plan gratis) por imagen
const KB = (n: number) => `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

/**
 * Achica las fotos en el navegador antes de subirlas: lado más largo 2400 px y buena calidad.
 * Así se puede subir directo lo que sale del celular o de la cámara (aunque pese 15 o 20 MB),
 * sin tener que achicarlas a mano. Las que tienen fondo transparente (logos) lo conservan.
 */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || /gif|svg/.test(file.type)) return file;
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    // Formato que el navegador no puede abrir (por ej. HEIC del iPhone en Chrome): va tal cual si entra.
    if (file.size <= CLOUD_MAX) return file;
    throw new Error(
      `No se pudo achicar esta foto (${KB(file.size)}). Si es de iPhone, cambiá en el iPhone: Ajustes → Cámara → Formatos → “Más compatible”, o abrila y guardala como JPG.`,
    );
  }
  const big = Math.max(bmp.width, bmp.height) > MAX_SIDE;
  if (!big && file.size < 1_500_000) return file; // ya está liviana
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  // ¿Tiene transparencia? (solo puede pasar en PNG/WebP)
  let alpha = false;
  if (/png|webp/.test(file.type)) {
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 3; i < d.length; i += 4 * 97) if (d[i] < 250) { alpha = true; break; }
  }
  const out = await new Promise<Blob | null>((res) => canvas.toBlob(res, alpha ? "image/webp" : "image/jpeg", 0.86));
  return out && out.size < file.size ? out : file;
}

/** Pasa los errores de Cloudinary a algo entendible. */
function friendly(msg: string, size: number) {
  if (/file size too large|maximum is/i.test(msg)) return `La foto pesa ${KB(size)} y el máximo es 10 MB. Probá con otra o sacale una captura.`;
  if (/invalid image|unsupported|format/i.test(msg)) return "Ese archivo no es una imagen válida. Usá JPG, PNG o WebP.";
  if (/signature|api key|stale/i.test(msg)) return "Se venció la autorización para subir. Recargá la página y probá de nuevo.";
  return msg || "Error al subir";
}

const isVideoFile = (f: File) => f.type.startsWith("video/");

function upload(file: Blob, sign: { timestamp: number; signature: string; folder: string; apiKey: string; cloudName: string }, onProgress: (p: number) => void) {
  return new Promise<MediaAsset>((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("api_key", sign.apiKey);
    fd.append("timestamp", String(sign.timestamp));
    fd.append("signature", sign.signature);
    fd.append("folder", sign.folder);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sign.cloudName}/auto/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      const r = JSON.parse(xhr.responseText || "{}");
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ public_id: r.public_id, url: r.secure_url, width: r.width, height: r.height, resource_type: r.resource_type === "video" ? "video" : "image" });
      } else reject(new Error(friendly(r?.error?.message || "", file.size)));
    };
    xhr.onerror = () => reject(new Error("Sin conexión"));
    xhr.send(fd);
  });
}

/**
 * Subidor de imágenes/videos a Cloudinary.
 * Guarda el resultado en un input oculto (JSON) con el nombre indicado, para enviarlo con el formulario.
 */
export function ImageUploader({
  name,
  initial = [],
  folder,
  multiple = true,
  accept = "image/*",
  max = 20,
  label = "Subir fotos",
  onChange,
  aspect = "1/1",
  fit = "cover",
  guide,
  crops,
  captions = false,
}: {
  /** Permite cargar textos propios por foto (portada). */
  captions?: boolean;
  /** Proporción del recuadro, igual a cómo se ve en la web (ej: "16/9", "4/3"). */
  aspect?: string;
  /** "contain" para logos: se ve entera, sin recortar. */
  fit?: "cover" | "contain";
  /** Dónde se ve y medida ideal, para mostrarle al usuario. */
  guide?: { where: string; size: string };
  /** Recortes con los que se muestra en la web (para el editor de encuadre). */
  crops?: Crop[];
  name?: string;
  onChange?: (items: MediaAsset[]) => void;
  initial?: MediaAsset[];
  folder: "usados" | "catalogo" | "trabajos" | "sitio";
  multiple?: boolean;
  accept?: string;
  max?: number;
  label?: string;
}) {
  const [items, setItems] = useState<MediaAsset[]>(initial);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onChangeRef.current?.(items);
  }, [items]);
  const [uploading, setUploading] = useState<Uploading[]>([]);
  const [drag, setDrag] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const canFocus = fit === "cover" && !accept.startsWith("video");
  const frames: Crop[] = crops?.length ? crops : [{ label: "Así se ve en la web", aspect }];
  const setFocus = (i: number, focus: { x: number; y: number }) => setItems((cur) => cur.map((it, k) => (k === i ? { ...it, focus } : it)));
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      setError(null);
      const list = Array.from(files).slice(0, multiple ? max - items.length : 1);
      if (!list.length) return;
      const res = await fetch("/api/cloudinary/sign", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ folder }) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setError(j.error || "No se pudo autorizar la subida.");
        return;
      }
      const sign = await res.json();
      await Promise.all(
        list.map(async (file) => {
          const key = `${file.name}-${Math.random()}`;
          setUploading((u) => [...u, { key, name: file.name, progress: 0 }]);
          try {
            const blob = await shrink(file);
            if (blob.size > CLOUD_MAX && !isVideoFile(file)) throw new Error(`La foto pesa ${KB(blob.size)} y el máximo es 10 MB.`);
            const asset = await upload(blob, sign, (p) => setUploading((u) => u.map((x) => (x.key === key ? { ...x, progress: p } : x))));
            setItems((cur) => (multiple ? [...cur, asset] : [asset]));
            setUploading((u) => u.filter((x) => x.key !== key));
          } catch (e) {
            setUploading((u) => u.map((x) => (x.key === key ? { ...x, error: (e as Error).message } : x)));
          }
        }),
      );
    },
    [folder, items.length, max, multiple],
  );

  const move = (i: number, d: number) =>
    setItems((cur) => {
      const next = [...cur];
      const j = i + d;
      if (j < 0 || j >= next.length) return cur;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const makeCover = (i: number) => setItems((cur) => [cur[i], ...cur.filter((_, k) => k !== i)]);
  const remove = (i: number) => setItems((cur) => cur.filter((_, k) => k !== i));
  const isVideo = accept.startsWith("video");
  const [aw, ah] = aspect.split("/").map(Number);
  const wide = aw / (ah || 1) >= 1.5;

  return (
    <div>
      {name && <input type="hidden" name={name} value={JSON.stringify(items)} />}
      {guide && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-line bg-ink px-4 py-3 text-sm">
          <Ruler className="mt-0.5 size-4 shrink-0 text-brand" />
          <p className="leading-relaxed text-muted">
            <span className="font-semibold text-white">Se ve en:</span> {guide.where}
            <br />
            <span className="font-semibold text-white">Medida ideal:</span> {guide.size}
            {canFocus && <span className="text-dim"> · Con <Crosshair className="inline size-3.5 align-[-2px]" /> elegís qué parte de la foto no se corta.</span>}
          </p>
        </div>
      )}
      {captions ? (
        <div className="space-y-3">
          {items.map((it, i) => {
            const own = !!it.caption;
            return (
              <div key={it.public_id} className="rounded-2xl border border-line bg-ink p-3 sm:p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative w-full shrink-0 overflow-hidden rounded-xl bg-[#0d0d0f] sm:w-56" style={{ aspectRatio: aspect }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(it, 600)} alt="" className="h-full w-full object-cover" style={focusStyle(it.focus)} />
                    <span className="absolute left-2 top-2 rounded-full bg-[#0d0d0f]/80 px-2 py-0.5 text-[0.65rem] font-bold text-[#fff]">
                      {i === 0 ? "1 · Sale primero" : `Foto ${i + 1}`}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                        <input
                          type="checkbox"
                          checked={own}
                          onChange={(e) =>
                            setItems((cur) =>
                              cur.map((x, k) => (k === i ? (e.target.checked ? { ...x, caption: x.caption ?? {} } : { ...x, caption: undefined }) : x)),
                            )
                          }
                          className="peer sr-only"
                        />
                        <span className="relative h-5 w-9 shrink-0 rounded-full bg-panel-2 transition peer-checked:bg-brand after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-[#fff] after:transition peer-checked:after:translate-x-4" />
                        {own ? "Textos propios de esta foto" : "Usa los textos generales"}
                      </label>
                      <div className="ml-auto flex gap-1">
                        <RowBtn label="Subir" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></RowBtn>
                        <RowBtn label="Bajar" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></RowBtn>
                        <RowBtn label="Encuadrar: elegir qué parte no se corta" onClick={() => setEditing(i)}><Crosshair className="size-4" /></RowBtn>
                        <RowBtn label="Quitar foto" danger onClick={() => remove(i)}><Trash2 className="size-4" /></RowBtn>
                      </div>
                    </div>
                    {own ? (
                      <div className="mt-3">
                        <CaptionFields value={it.caption ?? {}} onChange={(caption) => setItems((cur) => cur.map((x, k) => (k === i ? { ...x, caption } : x)))} />
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-dim">Muestra el título, la etiqueta y la bajada generales de la portada. Activá el interruptor si querés un texto distinto para esta foto.</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {uploading.map((u) => (
            <div key={u.key} className="flex items-center gap-3 rounded-2xl border border-line bg-ink p-4 text-sm">
              {u.error ? (
                <span className="text-red-300">{u.name}: {u.error}</span>
              ) : (
                <>
                  <LoaderCircle className="size-5 animate-spin text-brand" />
                  <span className="flex-1 truncate text-muted">Subiendo {u.name}</span>
                  <span className="font-bold tabular-nums">{Math.round(u.progress * 100)}%</span>
                </>
              )}
            </div>
          ))}
          {items.length < max && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 py-6 text-sm font-semibold transition",
                drag ? "border-brand bg-brand/10 text-brand" : "border-line text-muted hover:border-brand hover:text-brand",
              )}
            >
              <ImagePlus className="size-5" />
              {label} <span className="font-normal text-dim">o arrastrá acá · quedan {max - items.length}</span>
            </button>
          )}
        </div>
      ) : (
      <div
        className={cn(
          "grid gap-3",
          !multiple ? (wide ? "max-w-sm grid-cols-1" : "max-w-56 grid-cols-1") : wide ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
        )}
      >
        {items.map((it, i) => (
          <div key={it.public_id} className={cn("group relative overflow-hidden rounded-xl border border-line", fit === "contain" ? "bg-[#0d0d0f]" : "bg-ink")} style={{ aspectRatio: aspect }}>
            {it.resource_type === "video" ? (
              <video src={it.url} className="h-full w-full object-cover" muted playsInline />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mediaUrl(it, 600)}
                alt=""
                className={cn("h-full w-full", fit === "contain" ? "object-contain p-3" : "object-cover")}
                style={fit === "cover" ? focusStyle(it.focus) : undefined}
              />
            )}
            {multiple && i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[0.6rem] font-bold text-on-brand uppercase">Portada</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-ink to-transparent p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              {multiple ? (
                <div className="flex gap-1">
                  <IconBtn label="Mover a la izquierda" onClick={() => move(i, -1)}><ArrowLeft className="size-3.5" /></IconBtn>
                  <IconBtn label="Mover a la derecha" onClick={() => move(i, 1)}><ArrowRight className="size-3.5" /></IconBtn>
                  {i > 0 && <IconBtn label="Usar de portada" onClick={() => makeCover(i)}><Star className="size-3.5" /></IconBtn>}
                </div>
              ) : <span />}
              <div className="flex gap-1">
                {canFocus && it.resource_type !== "video" && (
                  <IconBtn label="Encuadrar: elegir qué parte no se corta" onClick={() => setEditing(i)}><Crosshair className="size-3.5" /></IconBtn>
                )}
                <IconBtn label="Quitar" danger onClick={() => remove(i)}><Trash2 className="size-3.5" /></IconBtn>
              </div>
            </div>
          </div>
        ))}

        {uploading.map((u) => (
          <div key={u.key} className="relative grid place-items-center overflow-hidden rounded-xl border border-line bg-ink p-3 text-center" style={{ aspectRatio: aspect }}>
            {u.error ? (
              <p className="text-xs text-red-300">{u.name}: {u.error}</p>
            ) : (
              <>
                <LoaderCircle className="size-6 animate-spin text-brand" />
                <span className="absolute inset-x-0 bottom-0 h-1 bg-brand transition-all" style={{ width: `${Math.round(u.progress * 100)}%` }} />
                <span className="absolute bottom-3 text-xs font-bold text-muted">{Math.round(u.progress * 100)}%</span>
              </>
            )}
          </div>
        ))}

        {(multiple ? items.length < max : items.length === 0) && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
            style={{ aspectRatio: aspect }}
            className={cn(
              "flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-3 text-center text-sm font-semibold transition",
              drag ? "border-brand bg-brand/10 text-brand" : "border-line text-muted hover:border-brand hover:text-brand",
            )}
          >
            {isVideo ? <Video className="size-7" /> : <ImagePlus className="size-7" />}
            <span>{label}</span>
            <span className="text-[0.65rem] font-normal text-dim">o arrastrá acá</span>
          </button>
        )}
      </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      {editing !== null && items[editing] && (
        <FocusEditor
          asset={items[editing]}
          crops={frames}
          onClose={() => setEditing(null)}
          onSave={(focus) => {
            setFocus(editing, focus);
            setEditing(null);
          }}
        />
      )}
      {multiple && items.length > 1 && <p className="mt-3 text-xs text-dim">La primera foto es la portada. Usá las flechas o la estrella para reordenar.</p>}
      {items.length > 0 && <p className="mt-2 text-xs text-dim">Los cambios se aplican al tocar Guardar.</p>}
    </div>
  );
}

function RowBtn({ children, label, onClick, danger, disabled }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "grid size-9 place-items-center rounded-lg border border-line text-muted transition disabled:opacity-30",
        danger ? "hover:border-red-400 hover:text-red-300" : "hover:border-brand hover:text-brand",
      )}
    >
      {children}
    </button>
  );
}

function IconBtn({ children, label, onClick, danger }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cn("grid size-7 place-items-center rounded-lg bg-ink/90 text-white transition", danger ? "hover:bg-red-500" : "hover:bg-brand hover:text-on-brand")}
    >
      {children}
    </button>
  );
}
