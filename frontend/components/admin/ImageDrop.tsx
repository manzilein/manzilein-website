"use client";
import { useEffect, useState } from "react";
import { ImagePlus, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props { file?: File; url?: string; onChange: (f?: File) => void; className?: string }

export function ImageDrop({ file, url, onChange, className }: Props) {
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (!file) return setPreview(url);
    const o = URL.createObjectURL(file); setPreview(o);
    return () => URL.revokeObjectURL(o);
  }, [file, url]);
  const pick = (f?: File) => f?.type.startsWith("image/") && onChange(f);

  if (preview) return (
    <div className={cn("relative overflow-hidden rounded-lg border", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={preview} alt="Preview" className="h-full min-h-32 w-full object-cover" />
      <div className="absolute right-2 top-2 flex gap-1">
        <div className="relative inline-flex">
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="size-8"
            onClick={() => document.getElementById("replace-image")?.click()}
          >
            <RefreshCw className="size-4" />
          </Button>

          <input
            id="replace-image"
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </div>
      </div>
    </div>
  );
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
      className={cn("flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground transition-colors hover:bg-accent", over && "border-primary bg-accent", className)}>
      <ImagePlus className="size-6" /> Drop an image or click to browse
      <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
    </label>
  );
}
