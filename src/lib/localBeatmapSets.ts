import { useGameStore } from "@/stores/gameStore";
import { useLocalBeatmapSetsStore } from "@/stores/localBeatmapSetsStore";
import { getBeatmapSetFromOsz } from "./beatmapParser";
import { idb } from "./idb";
import type { BeatmapSet } from "./osuApi";

export type ImportResult = {
  added: number;
  skipped: number;
  failures: { name: string; message: string }[];
};

export const isOszFile = (file: File) =>
  file.name.toLowerCase().endsWith(".osz");

const getDedupeKey = (beatmapSet: BeatmapSet) =>
  [
    beatmapSet.artist.trim().toLowerCase(),
    beatmapSet.title.trim().toLowerCase(),
    beatmapSet.creator.trim().toLowerCase(),
  ].join("::");

/**
 * Reads one or more .osz files, stores them in IndexedDB and adds them to the
 * local library so they can be played again later - even with no connection.
 */
export async function importBeatmapFiles(files: File[]): Promise<ImportResult> {
  const result: ImportResult = { added: 0, skipped: 0, failures: [] };

  for (const file of files) {
    if (!isOszFile(file)) {
      result.failures.push({
        name: file.name,
        message: "Not an .osz beatmap file.",
      });
      continue;
    }

    let beatmapSet: BeatmapSet | null = null;

    try {
      beatmapSet = await getBeatmapSetFromOsz(file);

      if (beatmapSet.beatmaps.length === 0) {
        throw new Error("No osu!mania difficulties in this beatmap.");
      }

      const dedupeKey = getDedupeKey(beatmapSet);

      // Read fresh state so duplicates inside the same batch are caught too
      const alreadyStored = useLocalBeatmapSetsStore
        .getState()
        .localBeatmapSets.some(
          (entry) => getDedupeKey(entry.beatmapSet) === dedupeKey,
        );

      if (alreadyStored) {
        result.skipped += 1;
        continue;
      }

      // Keep the cover image so the library renders without the original file
      let cover: Blob | undefined;
      if (beatmapSet.coverUrl) {
        try {
          cover = await (await fetch(beatmapSet.coverUrl)).blob();
        } catch {
          cover = undefined;
        }
      }

      const key =
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      await idb.saveLocalBeatmapSet(key, file, cover);

      // Object URLs only live for this session, so they are not persisted
      const storedBeatmapSet: BeatmapSet = {
        ...beatmapSet,
        coverUrl: undefined,
        previewUrl: undefined,
      };

      useLocalBeatmapSetsStore.getState().addLocalBeatmapSet({
        key,
        name: file.name,
        dateAdded: Date.now(),
        beatmapSet: storedBeatmapSet,
      });

      result.added += 1;
    } catch (error) {
      result.failures.push({
        name: file.name,
        message:
          error instanceof Error ? error.message : "Could not read this file.",
      });
    } finally {
      if (beatmapSet?.coverUrl) {
        URL.revokeObjectURL(beatmapSet.coverUrl);
      }

      if (beatmapSet?.previewUrl) {
        URL.revokeObjectURL(beatmapSet.previewUrl);
      }
    }
  }

  return result;
}

/** Starts a difficulty from a stored beatmap set, straight from IndexedDB. */
export async function playLocalBeatmapSet(
  key: string,
  beatmapId?: number,
): Promise<boolean> {
  const entry = useLocalBeatmapSetsStore
    .getState()
    .localBeatmapSets.find((item) => item.key === key);

  const stored = await idb.getLocalBeatmapSet(key);

  if (!stored) {
    throw new Error("This beatmap file is no longer stored on this device.");
  }

  const file = new File([stored.file], entry?.name ?? "beatmap.osz", {
    type: "application/zip",
  });

  const gameStore = useGameStore.getState();
  await gameStore.setUploadedBeatmapSet(file);

  const uploadedSet = useGameStore.getState().beatmapSet;

  if (!uploadedSet) {
    return false;
  }

  const target =
    uploadedSet.beatmaps.find((beatmap) => beatmap.id === beatmapId) ??
    uploadedSet.beatmaps[0];

  if (!target) {
    return false;
  }

  useGameStore.getState().startGame(target.id);

  return true;
}

export async function deleteLocalBeatmapSet(key: string) {
  await idb.deleteLocalBeatmapSet(key);
  useLocalBeatmapSetsStore.getState().removeLocalBeatmapSet(key);
}
