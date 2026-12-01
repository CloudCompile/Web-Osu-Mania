import { getDiffColour } from "@/lib/colors";
import { idb } from "@/lib/idb";
import {
  deleteLocalBeatmapSet,
  playLocalBeatmapSet,
} from "@/lib/localBeatmapSets";
import type { LocalBeatmapSet } from "@/stores/localBeatmapSetsStore";
import { useLocalBeatmapSetsStore } from "@/stores/localBeatmapSetsStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { cn, secondsToMMSS } from "@/lib/utils";
import {
  CloudOff,
  HardDrive,
  Loader2,
  Play,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AddBeatmapsButton from "../upload/addBeatmapsButton";

const LocalCover = ({ setKey }: { setKey: string }) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const load = async () => {
      const stored = await idb.getLocalBeatmapSet(setKey);

      if (!stored?.cover || cancelled) {
        return;
      }

      objectUrl = URL.createObjectURL(stored.cover);
      setUrl(objectUrl);
    };

    void load();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [setKey]);

  return (
    <span className="bg-card absolute inset-0 -z-10 overflow-hidden">
      {url ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
        />
      ) : (
        <span className="from-primary/20 to-background absolute inset-0 bg-gradient-to-br via-transparent" />
      )}

      <span className="scrim absolute inset-0" />
    </span>
  );
};

const LocalBeatmapSetCard = ({ entry }: { entry: LocalBeatmapSet }) => {
  const [busyBeatmapId, setBusyBeatmapId] = useState<number | null>(null);
  const preferMetadataInOriginalLanguage =
    useSettingsStore.use.preferMetadataInOriginalLanguage();

  const beatmapSet = entry.beatmapSet;
  const title = preferMetadataInOriginalLanguage
    ? beatmapSet.title_unicode || beatmapSet.title
    : beatmapSet.title;
  const artist = preferMetadataInOriginalLanguage
    ? beatmapSet.artist_unicode || beatmapSet.artist
    : beatmapSet.artist;

  const play = async (beatmapId: number) => {
    setBusyBeatmapId(beatmapId);

    try {
      await playLocalBeatmapSet(entry.key, beatmapId);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not open this beatmap.",
      );
    } finally {
      setBusyBeatmapId(null);
    }
  };

  return (
    <div className="card-hover group relative flex h-44 flex-col overflow-hidden rounded-2xl border border-white/5 p-3.5 ring-1 ring-white/5">
      <LocalCover setKey={entry.key} />

      <div className="z-10 flex items-start justify-between gap-2">
        <span className="flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[0.6rem] leading-none font-extrabold tracking-wide text-[#8ad4ff] uppercase backdrop-blur-sm">
          <HardDrive className="size-2.5" />
          Offline
        </span>

        <button
          type="button"
          title="Remove from library"
          className="flex size-7 items-center justify-center rounded-lg bg-black/50 text-white/70 opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-red-500/80 hover:text-white"
          onClick={async () => {
            await deleteLocalBeatmapSet(entry.key);
            toast("Removed from your local library.");
          }}
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>

      <div className="z-10 mt-auto min-w-0">
        <div className="w-full truncate text-[1.05rem] leading-tight font-bold tracking-tight text-shadow-sm">
          {title || entry.name}
        </div>
        <div className="text-primary/90 truncate text-xs font-semibold">
          {artist || "Unknown artist"}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {beatmapSet.beatmaps.map((beatmap) => (
            <button
              key={beatmap.id}
              type="button"
              onClick={() => void play(beatmap.id)}
              disabled={busyBeatmapId !== null}
              title={`Play ${beatmap.version} (${beatmap.difficulty_rating.toFixed(2)}★)`}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2 py-1 text-[0.68rem] font-bold tabular-nums shadow-sm transition disabled:opacity-60",
                "hover:brightness-110 active:scale-95",
              )}
              style={{
                backgroundColor: getDiffColour(beatmap.difficulty_rating),
                color: beatmap.difficulty_rating >= 6.5 ? "#f8fafc" : "#14181c",
              }}
            >
              {busyBeatmapId === beatmap.id ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Play className="size-3 fill-current" />
              )}
              {beatmap.cs}K {beatmap.difficulty_rating.toFixed(1)}
            </button>
          ))}
        </div>

        <div className="text-foreground/60 mt-1 text-[0.65rem] font-medium">
          {secondsToMMSS(
            Math.max(...beatmapSet.beatmaps.map((b) => b.total_length)),
          )}{" "}
          • added {new Date(entry.dateAdded).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

const LocalBeatmapSets = ({ className }: { className?: string }) => {
  const localBeatmapSets = useLocalBeatmapSetsStore.use.localBeatmapSets();

  if (localBeatmapSets.length === 0) {
    return (
      <div className="mx-auto mt-10 max-w-2xl text-center">
        <div className="border-primary/40 bg-card/60 flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed p-10">
          <div className="bg-primary/15 text-primary flex size-14 items-center justify-center rounded-2xl">
            <CloudOff className="size-7" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Your offline library is empty
            </h1>
            <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-sm">
              Add <span className="text-foreground font-semibold">.osz</span>{" "}
              files once and they stay on this device — playable with no
              connection at all. Drag them anywhere on the page, or:
            </p>
          </div>

          <AddBeatmapsButton className="h-10 px-4 text-sm" />

          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Upload className="size-3" />
            You can drop several files at the same time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Local library</h1>
          <p className="text-muted-foreground text-xs">
            {localBeatmapSets.length} beatmap
            {localBeatmapSets.length === 1 ? "" : "s"} stored on this device •
            playable offline
          </p>
        </div>

        <AddBeatmapsButton className="h-9 px-3" />
      </div>

      <div
        className={cn(
          "grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4",
          className,
        )}
      >
        {localBeatmapSets.map((entry) => (
          <LocalBeatmapSetCard key={entry.key} entry={entry} />
        ))}
      </div>
    </>
  );
};

export default LocalBeatmapSets;
