import { getDiffColour } from "@/lib/colors";
import type { Beatmap, BeatmapSet, Status } from "@/lib/osuApi";
import { cn, secondsToMMSS } from "@/lib/utils";
import { Clock, Metronome } from "lucide-react";
import {
  BEATMAP_COVER_PROVIDERS,
  useSettingsStore,
} from "../../stores/settingsStore";

const getStatusClass = (status: Status) => {
  switch (status) {
    case "ranked":
      return "bg-[#b3ff66]/95 text-[#20301a]"; // Green
    case "qualified":
      return "bg-[#66ccff]/95 text-[#102630]"; // Blue
    case "loved":
      return "bg-[#ff66ab]/95 text-[#31101f]"; // Pink
    case "pending":
      return "bg-[#ffd966]/95 text-[#312510]"; // Yellow
    case "wip":
      return "bg-[#ff9966]/95 text-[#331a0e]"; // Orange
    case "graveyard":
      return "bg-black/80 text-[#9aa7ad]"; // Gray
    case "local":
      return "bg-[#8ad4ff]/95 text-[#0f2530]"; // Cyan
  }
};

const BeatmapSetCover = ({
  beatmapSet,
  filteredBeatmaps,
}: {
  beatmapSet: BeatmapSet;
  filteredBeatmaps: Beatmap[];
}) => {
  const beatmapCoverProvider = useSettingsStore.use.beatmapCoverProvider();
  const customBeatmapCoverProvider =
    useSettingsStore.use.customBeatmapCoverProvider();
  const hideBeatmapSetCovers = useSettingsStore.use.hideBeatmapSetCovers();
  const preferMetadataInOriginalLanguage =
    useSettingsStore.use.preferMetadataInOriginalLanguage();

  const coverUrl =
    beatmapSet.coverUrl ??
    (beatmapCoverProvider !== "Custom"
      ? BEATMAP_COVER_PROVIDERS[beatmapCoverProvider]
      : customBeatmapCoverProvider
    ).replace("$setId", beatmapSet.id.toString());

  const artist = preferMetadataInOriginalLanguage
    ? beatmapSet.artist_unicode
    : beatmapSet.artist;

  const title = preferMetadataInOriginalLanguage
    ? beatmapSet.title_unicode
    : beatmapSet.title;

  const duration = secondsToMMSS(
    Math.max(...beatmapSet.beatmaps.map((beatmap) => beatmap.total_length)),
  );

  const bpm = beatmapSet.beatmaps[0].bpm;

  return (
    <>
      {/* Background cover */}
      <span className="bg-card absolute inset-0 -z-10 overflow-hidden">
        {!hideBeatmapSetCovers && (
          <img
            src={coverUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.05]"
            sizes="720px"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}

        {/* Readability scrim */}
        <span className="scrim absolute inset-0" />

        {/* Subtle top sheen */}
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      </span>

      {/* Details */}
      <div className="mt-auto min-w-0">
        <div className="flex flex-wrap items-center gap-1">
          {beatmapSet.status && (
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[0.6rem] leading-none font-extrabold tracking-wide uppercase backdrop-blur-sm",
                getStatusClass(beatmapSet.status),
              )}
            >
              {beatmapSet.status}
            </span>
          )}

          {beatmapSet.nsfw && (
            <span
              className="rounded-md bg-black/70 px-1.5 py-0.5 text-[0.6rem] leading-none font-extrabold text-[#ebc247] backdrop-blur-sm"
              title="Explicit"
            >
              E
            </span>
          )}

          {beatmapSet.track_id != null && (
            <span
              className="rounded-md bg-black/70 px-1.5 py-0.5 text-[0.6rem] leading-none font-extrabold text-[#47b4eb] backdrop-blur-sm"
              title="Featured Artist"
            >
              FA
            </span>
          )}

          {/* Difficulty pills */}
          <span className="ml-0.5 flex flex-wrap items-center gap-1">
            {filteredBeatmaps.slice(0, 4).map((beatmap) => (
              <span
                key={beatmap.id}
                className="rounded-md px-1.5 py-0.5 text-[0.6rem] leading-none font-extrabold tabular-nums shadow-sm"
                style={{
                  backgroundColor: getDiffColour(beatmap.difficulty_rating),
                  color:
                    beatmap.difficulty_rating >= 6.5 ? "#f8fafc" : "#14181c",
                }}
                title={`${beatmap.version} • ${beatmap.difficulty_rating.toFixed(2)}★`}
              >
                {beatmap.cs}K {beatmap.difficulty_rating.toFixed(1)}
              </span>
            ))}
            {filteredBeatmaps.length > 4 && (
              <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[0.6rem] leading-none font-bold text-white backdrop-blur-sm">
                +{filteredBeatmaps.length - 4}
              </span>
            )}
          </span>
        </div>

        <div
          className="mt-1.5 w-full truncate text-[1.05rem] leading-tight font-bold tracking-tight text-shadow-sm"
          title={title}
        >
          {title}
        </div>

        <div className="flex w-full items-end justify-between gap-2">
          <span
            className="text-primary/90 truncate text-xs font-semibold text-shadow-sm"
            title={artist}
          >
            {artist}
          </span>

          <div className="text-foreground/70 flex shrink-0 items-center gap-1.5 text-[0.7rem] font-medium">
            {bpm != null && (
              <span className="flex items-center gap-0.5">
                <Metronome className="size-3.5" />
                {Math.max(...beatmapSet.beatmaps.map((b) => b.bpm ?? 0))}
              </span>
            )}
            <span className="flex items-center gap-0.5">
              <Clock className="size-3.5" />
              {duration}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default BeatmapSetCover;
