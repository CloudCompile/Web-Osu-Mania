import { importBeatmapFiles } from "@/lib/localBeatmapSets";
import { cn } from "@/lib/utils";
import { Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const AddBeatmapsButton = ({ className }: { className?: string }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }

    setIsImporting(true);

    try {
      const result = await importBeatmapFiles(Array.from(files));

      if (result.added > 0) {
        toast.success(
          result.added === 1
            ? "Beatmap added to your local library."
            : `${result.added} beatmaps added to your local library.`,
          {
            description:
              "Saved on this device - playable without a connection.",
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
            description: result.failures.map((f) => f.message).join(" • "),
            duration: 8000,
          },
        );
      }
    } finally {
      setIsImporting(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isImporting}
        title="Add .osz beatmap files"
        className={cn(
          "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors disabled:opacity-60",
          className,
        )}
      >
        {isImporting ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Upload className="size-3.5" />
        )}
        <span className="hidden sm:inline">
          {isImporting ? "Adding..." : "Add beatmap"}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".osz,application/zip"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />
    </>
  );
};

export default AddBeatmapsButton;
