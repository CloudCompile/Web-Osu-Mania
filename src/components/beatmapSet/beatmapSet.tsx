import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useFilteredBeatmaps } from "@/hooks/useFilteredBeatmaps";
import { playAudioPreview, stopAudioPreview } from "@/lib/audio";
import type { BeatmapSet as BeatmapSetData } from "@/lib/osuApi";
import { getBeatmapSet } from "@/lib/osuApi";
import { parseCategoryParam } from "@/lib/searchParams/categoryParam";
import { Route } from "@/routes";
import { useCollectionsStore } from "@/stores/collectionsStore";
import { useStoredBeatmapSetsStore } from "@/stores/storedBeatmapSetsStore";
import { useQueryClient } from "@tanstack/react-query";
import { Play } from "lucide-react";
import { useState } from "react";
import { useSettingsStore } from "../../stores/settingsStore";
import BeatmapList from "./beatmapList";
import BeatmapSetPageButton from "./beatmapPageButton";
import BeatmapSetCover from "./beatmapSetCover";
import CollectionsDropdown from "./collectionsDropdown";
import IndexedDbButton from "./indexedDbButton";
import PreviewProgressBar from "./previewProgressBar";

const BeatmapSet = ({ beatmapSet }: { beatmapSet: BeatmapSetData }) => {
  const search = Route.useSearch();
  const category = parseCategoryParam(search.category);
  const setCollections = useCollectionsStore((state) => state.setCollections);
  const setStoredBeatmapSets =
    useStoredBeatmapSetsStore.use.setStoredBeatmapSets();
  const queryClient = useQueryClient();
  const [preview, setPreview] = useState<Howl | null>(null);
  const collection = search.collection;
  const filteredBeatmaps = useFilteredBeatmaps(beatmapSet);

  const handleOpenChange = async (isOpen: boolean) => {
    if (isOpen) {
      playPreview();

      // If the category is "Stored" or a collection is selected, fetch the beatmap set data
      // in case the stored data is out of date
      if (category === "Stored" || collection) {
        const beatmapSetData = await queryClient.fetchQuery({
          queryKey: ["beatmapSets", beatmapSet.id],
          queryFn: () => getBeatmapSet(beatmapSet.id),
          staleTime: Infinity,
          retry: 0,
        });

        if (category === "Stored") {
          setStoredBeatmapSets((draft) => {
            const index = draft.findIndex((set) => set.id === beatmapSet.id);
            draft.splice(index, 1, beatmapSetData);
          });
        } else if (collection) {
          setCollections((draft) => {
            draft[collection].splice(
              draft[collection].findIndex((set) => set.id === beatmapSet.id),
              1,
              beatmapSetData,
            );
          });
        }
      }
    } else {
      stopPreview();
    }
  };

  const playPreview = () => {
    const musicVolume = useSettingsStore.getState().musicVolume;
    const audio = playAudioPreview(beatmapSet.id, musicVolume);
    setPreview(audio);
  };

  const stopPreview = () => {
    if (preview) {
      stopAudioPreview(preview);
      setPreview(null);
    }
  };

  return (
    <Popover onOpenChange={handleOpenChange}>
      <div className="group relative">
        <PopoverTrigger className="card-hover group-hover:border-primary/40 relative flex h-44 w-full flex-col overflow-hidden rounded-2xl border border-white/5 p-3.5 text-start ring-1 ring-white/5 transition">
          <BeatmapSetCover
            beatmapSet={beatmapSet}
            filteredBeatmaps={filteredBeatmaps}
          />

          {/* Hover play affordance */}
          <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="bg-primary text-primary-foreground flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold shadow-xl">
              <Play className="size-3.5 fill-current" />
              Play
            </span>
          </span>

          {preview && (
            <div className="absolute inset-x-0 bottom-0">
              <PreviewProgressBar preview={preview} />
            </div>
          )}
        </PopoverTrigger>

        <div className="absolute top-3 left-3 flex gap-1.5 opacity-80 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
          <IndexedDbButton beatmapSet={beatmapSet} />
        </div>

        {beatmapSet.id > 0 && (
          <div className="absolute top-3 right-3 flex gap-1.5 opacity-80 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
            <CollectionsDropdown beatmapSet={beatmapSet} />
            <BeatmapSetPageButton beatmapSetId={beatmapSet.id} />
          </div>
        )}
      </div>

      <PopoverContent className="p-0">
        <BeatmapList
          beatmapSet={beatmapSet}
          filteredBeatmaps={filteredBeatmaps}
          stopPreview={stopPreview}
        />
      </PopoverContent>
    </Popover>
  );
};

export default BeatmapSet;
