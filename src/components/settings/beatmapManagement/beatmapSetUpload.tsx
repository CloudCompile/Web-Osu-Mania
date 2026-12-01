import { importBeatmapFiles } from "@/lib/localBeatmapSets";
import { cn } from "@/lib/utils";
import { Loader2, Upload } from "lucide-react";
import type { ChangeEvent, DragEvent } from "react";
import { useState } from "react";
import { notifyImportResult } from "../../upload/globalDropZone";

const BeatmapSetUpload = ({ className }: { className?: string }) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const loadFiles = async (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    setIsImporting(true);

    try {
      notifyImportResult(await importBeatmapFiles(files));
    } finally {
      setIsImporting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";

    void loadFiles(files);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    void loadFiles(Array.from(e.dataTransfer?.files ?? []));
  };

  return (
    <div
      className={cn("flex w-full items-center", className)}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDraggingOver(false);
        }
      }}
      onDrop={handleDrop}
    >
      <label
        htmlFor="beatmapSetUpload"
        className={cn(
          "group hover:border-primary/50 hover:bg-primary/5 flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/10 p-4 transition-colors",
          isDraggingOver && "border-primary/60 bg-primary/10",
          isImporting && "pointer-events-none opacity-70",
        )}
      >
        <div className="text-muted-foreground group-hover:text-foreground flex items-center justify-center gap-2 text-sm">
          {isImporting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          <p>
            <span className="text-foreground font-semibold">Click</span> or drag{" "}
            {isImporting ? "in progress..." : ".osz files here"}
          </p>
        </div>

        <p className="text-muted-foreground text-[0.7rem]">
          Multiple files supported • saved on this device for offline play
        </p>

        <input
          id="beatmapSetUpload"
          type="file"
          accept=".osz,application/zip"
          multiple
          className="hidden"
          onChange={handleChange}
        />
      </label>
    </div>
  );
};

export default BeatmapSetUpload;
