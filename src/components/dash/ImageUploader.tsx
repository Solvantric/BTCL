"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Image as ImageIcon, Star, Trash, UploadSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { cn, img } from "@/lib/utils";
import { fileToDataUrl } from "../ui";

/** Drag & drop / click / paste photo uploader. Photos are shrunk before saving. */
export function ImageUploader({ value, onChange, max = 5 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(0);

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return toast.error("Please choose image files (JPG, PNG, WebP).");
    const room = max - value.length;
    if (room <= 0) return toast.error(`You can add up to ${max} photos.`);
    setBusy(Math.min(room, list.length));
    try {
      const urls = await Promise.all(list.slice(0, room).map((f) => fileToDataUrl(f)));
      onChange([...value, ...urls]);
    } catch {
      toast.error("Couldn't read that image.");
    } finally {
      setBusy(0);
    }
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        onPaste={(e) => addFiles(e.clipboardData.files)}
        onClick={() => input.current?.click()}
        role="button"
        tabIndex={0}
        className={cn("flex cursor-pointer flex-col items-center justify-center rounded-[12px] border-2 border-dashed px-6 py-8 text-center transition", drag ? "scale-[1.01] border-accent bg-bg-tint" : "border-line hover:border-accent/60 hover:bg-bg-soft")}
      >
        <motion.span animate={drag ? { y: -4, scale: 1.1 } : { y: 0, scale: 1 }} className="grid h-12 w-12 place-items-center rounded-full bg-bg-tint text-accent">
          <UploadSimple size={22} weight="bold" />
        </motion.span>
        <p className="mt-3 text-[14px] font-semibold text-ink">{drag ? "Drop to upload" : "Drag photos here or click to browse"}</p>
        <p className="mt-0.5 text-[12px] text-ink-muted">
          Up to {max} photos · the first one is the cover · phone photos are fine
        </p>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
      </div>

      {(value.length > 0 || busy > 0) && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          <AnimatePresence>
            {value.map((src, i) => (
              <motion.div key={src.slice(-40) + i} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className={cn("group relative aspect-square overflow-hidden rounded-[8px] border-2", i === 0 ? "border-accent" : "border-transparent")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(src, 200, 200)} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute start-1 top-1 rounded-[3px] bg-accent px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-white">Cover</span>}
                <div className="absolute inset-0 flex items-end justify-center gap-1 bg-gradient-to-t from-black/60 to-transparent p-1.5 opacity-0 transition group-hover:opacity-100">
                  {i > 0 && (
                    <button type="button" title="Make cover" onClick={() => onChange([src, ...value.filter((_, k) => k !== i)])} className="grid h-7 w-7 place-items-center rounded-full bg-white text-black hover:bg-accent hover:text-white">
                      <Star size={13} weight="fill" />
                    </button>
                  )}
                  <button type="button" title="Remove" onClick={() => onChange(value.filter((_, k) => k !== i))} className="grid h-7 w-7 place-items-center rounded-full bg-white text-black hover:bg-[var(--bad)] hover:text-white">
                    <Trash size={13} />
                  </button>
                </div>
              </motion.div>
            ))}
            {Array.from({ length: busy }).map((_, i) => (
              <div key={`b${i}`} className="skeleton grid aspect-square place-items-center rounded-[8px]">
                <ImageIcon size={18} className="text-ink-muted" />
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
