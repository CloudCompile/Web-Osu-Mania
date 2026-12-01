import type { ImportResult } from "@/lib/localBeatmapSets";
import {
  importBeatmapFiles,
  playLocalBeatmapSet,
} from "@/lib/localBeatmapSets";
import { useLocalBeatmapSetsStore } from "@/stores/localBeatmapSetsStore";
import { FileArchive, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const notifyImportResult = (result: ImportResult) => {
  const newest = useLocalBeatmapSetsStore.getState().localBeatmapSets[0];

  if (result.added > 0) {
    toast.success(
      result.added === 1
        ? "Beatmap added to your local library."
        : `${result.added} beatmaps added to your local library.`,
      {
        description: "Saved on this device - playable without a connection.",
        action:
          newest && result.added === 1
            ? {
                label: "Play now",
                onClick: () => void playLocalBeatmapSet(newest.key),
              }
            : undefined,
      },
    );
  }

  if (result.skipped > 0) {
    toast.message(
      result.skipped === 1
        ? "That beatmap is already in your library."
        : `${result.skipped} beatmaps were already in your library.`,
    );
  }

  if (result.failures.length > 0) {
    toast.error(
      result.failures.length === 1
        ? `Could not import ${result.failures[0].name}`
        : `Could not import ${result.failures.length} files`,
      {
        description: result.failures
          .map((failure) => failure.message)
          .join(" • "),
        duration: 8000,
      },
    );
  }
};

const GlobalDropZone = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const dragDepth = useRef(0);

  useEffect(() => {
    const hasFiles = (event: DragEvent) =>
      Array.from(event.dataTransfer?.types ?? []).includes("Files");

    const handleDragEnter = (event: DragEvent) => {
      if (!hasFiles(event)) {
        return;
      }

      event.preventDefault();
      dragDepth.current += 1;
      setIsDragging(true);
    };

    const handleDragOver = (event: DragEvent) => {
      if (!hasFiles(event)) {
        return;
      }

      // Required so the browser fires `drop` instead of opening the file
      event.preventDefault();

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "copy";
      }
    };

    const handleDragLeave = (event: DragEvent) => {
      if (!hasFiles(event)) {
        return;
      }

      dragDepth.current = Math.max(0, dragDepth.current - 1);

      if (dragDepth.current === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = async (event: DragEvent) => {
      if (!hasFiles(event)) {
        return;
      }

      event.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);

      const files = Array.from(event.dataTransfer?.files ?? []);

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

    window.addEventListener("dragenter", handleDragEnter);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);

    return () => {
      window.removeEventListener("dragenter", handleDragEnter);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
    };
  }, []);

  if (!isDragging && !isImporting) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="bg-background/80 absolute inset-0 backdrop-blur-sm" />

      <div className="border-primary/60 bg-card/90 animate-fade-in relative flex w-full max-w-md flex-col items-center gap-3 rounded-3xl border-2 border-dashed p-10 text-center shadow-2xl">
        <div className="bg-primary/15 text-primary flex size-14 items-center justify-center rounded-2xl">
          {isImporting ? (
            <Loader2 className="size-7 animate-spin" />
          ) : (
            <FileArchive className="size-7" />
          )}
        </div>

        <h2 className="text-xl font-bold">
          {isImporting ? "Adding beatmaps..." : "Drop your .osz files"}
        </h2>

        <p className="text-muted-foreground max-w-xs text-sm">
          They are stored on this device and stay playable offline. You can drop
          several files at once.
        </p>
      </div>
    </div>
  );
};

export default GlobalDropZone;
