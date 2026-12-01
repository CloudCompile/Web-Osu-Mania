import type { BeatmapSet } from "@/lib/osuApi";
import { createIdbStorage, createSelectors } from "@/lib/zustand";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

export type LocalBeatmapSet = {
  key: string;
  name: string;
  dateAdded: number;
  beatmapSet: BeatmapSet;
};

type LocalBeatmapSetsState = {
  localBeatmapSets: LocalBeatmapSet[];
  addLocalBeatmapSet: (beatmapSet: LocalBeatmapSet) => void;
  removeLocalBeatmapSet: (key: string) => void;
  resetLocalBeatmapSets: () => void;
};

const useLocalBeatmapSetsStoreBase = create<LocalBeatmapSetsState>()(
  persist(
    immer((set) => ({
      localBeatmapSets: [],

      addLocalBeatmapSet: (beatmapSet) => {
        set((state) => {
          state.localBeatmapSets.unshift(beatmapSet);
        });
      },

      removeLocalBeatmapSet: (key) => {
        set((state) => {
          state.localBeatmapSets = state.localBeatmapSets.filter(
            (entry) => entry.key !== key,
          );
        });
      },

      resetLocalBeatmapSets: () => {
        set((state) => {
          state.localBeatmapSets = [];
        });
      },
    })),
    {
      name: "localBeatmapSets",
      storage: createIdbStorage(),
    },
  ),
);

export const useLocalBeatmapSetsStore = createSelectors(
  useLocalBeatmapSetsStoreBase,
);
