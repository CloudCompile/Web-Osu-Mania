import {
  BASE_API_URL,
  CATALOG_API_URL,
  CATALOG_RANKED_API_URL,
} from "@/osuMania/constants";
import type { GetBeatmapsResponse } from "@/routes/api/getBeatmaps";
import queryString from "query-string";
import type { Category } from "./searchParams/categoryParam";
import { DEFAULT_CATEGORY } from "./searchParams/categoryParam";
import type { Genre } from "./searchParams/genreParam";
import { GENRE_ID_MAP } from "./searchParams/genreParam";
import type { Language } from "./searchParams/languageParam";
import { LANGUAGE_INDEXES } from "./searchParams/languageParam";
import type { SortCriteria, SortDirection } from "./searchParams/sortParam";
import {
  DEFAULT_SORT_CRITERIA,
  DEFAULT_SORT_DIRECTION,
} from "./searchParams/sortParam";
import type { Stars } from "./searchParams/starsParam";

// Sets requested per mirror search call
const MIRROR_PAGE_SIZE = 50;
// Requests per page, so client-side filters can still fill a page
const MIRROR_MAX_REQUESTS = 3;

const RULESETS = ["fruits", "mania", "osu", "taiko"] as const;
export type Ruleset = (typeof RULESETS)[number];
// type RankStatus = "-2" | "-1" | "0" | "1" | "2" | "3" | "4;";

const STATUSES = [
  "ranked",
  "qualified",
  "loved",
  "pending",
  "graveyard",
  "wip",
  // A custom status that indicates the beatmap was uploaded as a file.
  // High scores are not recorded for local beatmaps.
  "local",
] as const;
export type Status = (typeof STATUSES)[number];

// Commented properties are unused and removed before caching

export type Beatmap = {
  beatmapset_id: number;
  difficulty_rating: number;
  id: number;
  mode: Ruleset;
  // status: RankStatus;
  total_length: number;
  user_id: number;
  version: string;
  bpm: number;

  cs: number; // Key count
  accuracy: number; // OD
  drain: number; // HP

  count_circles: number; // Tap note count
  count_sliders: number; // Hold note count

  // Custom properties
  hash?: string;
};

// type Covers = {
// cover: string;
// "cover@2x": string;
// card: string;
// "card@2x": string;
// list: string;
// "list@2x": string;
// slimcover: string;
// "slimcover@2x": string;
// };

export type BeatmapSet = {
  artist: string;
  artist_unicode: string;
  // covers: Covers;
  creator: string;
  // favourite_count: number;
  id: number; // Set to 0 for local beatmaps if the set ID could not be found
  nsfw: boolean;
  offset: number;
  // play_count: number;
  // preview_url: string;
  // source: string;
  status: Status;
  // spotlight: boolean;
  title: string;
  title_unicode: string;
  user_id?: number; // Undefined for local beatmap sets
  track_id?: number;
  // video: boolean;

  play_count?: number;
  favourite_count?: number;
  rating?: number;
  genre_id?: number;
  language_id?: number;
  ranked_date?: string;

  beatmaps: Beatmap[];

  // Custom properties
  coverUrl?: string;
  previewUrl?: string;
};

export async function getBeatmapSets({
  query,
  category,
  sortCriteria = DEFAULT_SORT_CRITERIA,
  sortDirection = DEFAULT_SORT_DIRECTION,
  cursorString,
  keys,
  stars,
  nsfw = true,
  genre,
  language,
}: {
  query: string;
  category: Category;
  sortCriteria: SortCriteria;
  sortDirection: SortDirection;
  cursorString?: string;
  keys: string[];
  stars: Stars;
  nsfw: boolean;
  genre: Genre;
  language: Language;
}) {
  const { min, max } = stars;

  const q = [
    stars.min !== null && `stars>=${min}`,
    stars.max !== null && `stars<=${max}`,
    keys && keys.map((key) => `key=${key}`).join(" "),
    query,
  ]
    .filter(Boolean)
    .join(" ");

  // Static builds have no API routes (and no way to keep the osu! OAuth secret),
  // so they query CORS-enabled mirrors and apply the filters and sorting the
  // mirrors do not support themselves.
  if (CATALOG_API_URL) {
    return getBeatmapSetsFromMirror(
      {
        query,
        nsfw,
        stars,
        keys,
        category,
        genre,
        language,
        sortCriteria,
        sortDirection,
      },
      cursorString,
    );
  }

  const url = queryString.stringifyUrl({
    url: `${BASE_API_URL}/api/getBeatmaps`,
    query: {
      q: q || undefined,
      m: 3, // 3 = mania mode
      sort:
        sortCriteria !== DEFAULT_SORT_CRITERIA ||
        sortDirection !== DEFAULT_SORT_DIRECTION
          ? `${sortCriteria}_${sortDirection}`
          : undefined,
      cursor_string: cursorString || undefined,
      s: category !== DEFAULT_CATEGORY ? category.toLowerCase() : undefined,
      nsfw,
      g: GENRE_ID_MAP[genre],
      l: LANGUAGE_INDEXES.get(language),
    },
  });

  const res = await fetch(url);

  if (!res.ok) {
    let errorMessage = `Code ${res.status}`;

    try {
      const message = await res.text();
      errorMessage += `: ${message}`;
    } catch (error) {}

    throw new Error(errorMessage);
  }

  const data: GetBeatmapsResponse = await res.json();
  return data;
}

type MirrorSearch = {
  query: string;
  nsfw: boolean;
  stars: Stars;
  keys: string[];
  category: Category;
  genre: Genre;
  language: Language;
  sortCriteria: SortCriteria;
  sortDirection: SortDirection;
};

// Statuses each category shows; null means every status
const MIRROR_CATEGORY_STATUSES: Record<Category, Status[] | null> = {
  Any: null,
  "Has Leaderboard": ["ranked", "qualified", "loved"],
  Ranked: ["ranked"],
  Qualified: ["qualified"],
  Loved: ["loved"],
  Pending: ["pending"],
  WIP: ["wip"],
  Graveyard: ["graveyard"],
};

// Categories a leaderboard-only mirror can serve
const MIRROR_RANKED_CATEGORIES: Category[] = [
  "Has Leaderboard",
  "Ranked",
  "Qualified",
  "Loved",
];

function matchesMirrorSearch(beatmapSet: BeatmapSet, search: MirrorSearch) {
  // Mirrors do not always honour the mode parameter, and a set without a
  // mania difficulty cannot be rendered or played
  if (!beatmapSet.beatmaps.some((beatmap) => beatmap.mode === "mania")) {
    return false;
  }

  const statuses = MIRROR_CATEGORY_STATUSES[search.category];

  if (statuses && !statuses.includes(beatmapSet.status)) {
    return false;
  }

  if (!search.nsfw && beatmapSet.nsfw) {
    return false;
  }

  if (
    search.genre !== "Any" &&
    beatmapSet.genre_id !== GENRE_ID_MAP[search.genre]
  ) {
    return false;
  }

  if (
    search.language !== "Any" &&
    beatmapSet.language_id !== LANGUAGE_INDEXES.get(search.language)
  ) {
    return false;
  }

  const { min, max } = search.stars;

  if (
    (min !== null || max !== null) &&
    !beatmapSet.beatmaps.some(
      (beatmap) =>
        (min === null || beatmap.difficulty_rating >= min) &&
        (max === null || beatmap.difficulty_rating <= max),
    )
  ) {
    return false;
  }

  if (
    search.keys.length > 0 &&
    !beatmapSet.beatmaps.some((beatmap) =>
      search.keys.includes(String(beatmap.cs)),
    )
  ) {
    return false;
  }

  return true;
}

function mirrorSortValue(beatmapSet: BeatmapSet, criteria: SortCriteria) {
  switch (criteria) {
    case "title":
      return beatmapSet.title.toLowerCase();
    case "artist":
      return beatmapSet.artist.toLowerCase();
    case "difficulty":
      return beatmapSet.beatmaps.length > 0
        ? Math.max(...beatmapSet.beatmaps.map((map) => map.difficulty_rating))
        : 0;
    case "ranked":
      return beatmapSet.ranked_date ? Date.parse(beatmapSet.ranked_date) : 0;
    case "rating":
      return beatmapSet.rating ?? 0;
    case "plays":
      return beatmapSet.play_count ?? 0;
    case "favourites":
      return beatmapSet.favourite_count ?? 0;
    default:
      // "relevance" keeps the mirror's own order; "Date Saved" is local only
      return 0;
  }
}

function sortMirrorBeatmapSets(
  beatmapsets: BeatmapSet[],
  criteria: SortCriteria,
  direction: SortDirection,
) {
  if (criteria === "relevance" || criteria === "Date Saved") {
    return beatmapsets;
  }

  return [...beatmapsets].sort((a, b) => {
    const aValue = mirrorSortValue(a, criteria);
    const bValue = mirrorSortValue(b, criteria);

    const comparison =
      typeof aValue === "string" && typeof bValue === "string"
        ? aValue.localeCompare(bValue)
        : Number(aValue) - Number(bValue);

    return direction === "asc" ? comparison : -comparison;
  });
}

async function getBeatmapSetsFromMirror(
  search: MirrorSearch,
  cursorString?: string,
): Promise<GetBeatmapsResponse> {
  const baseUrl = MIRROR_RANKED_CATEGORIES.includes(search.category)
    ? CATALOG_RANKED_API_URL
    : CATALOG_API_URL;

  let offset = Number(cursorString) || 0;
  const matches: BeatmapSet[] = [];
  let exhausted = false;

  for (let request = 0; request < MIRROR_MAX_REQUESTS; request++) {
    if (matches.length >= MIRROR_PAGE_SIZE) {
      break;
    }

    const url = queryString.stringifyUrl({
      url: `${baseUrl}/search`,
      query: {
        m: 3, // 3 = mania mode, read by catboy
        mode: 3, // 3 = mania mode, read by osu.direct
        q: search.query || undefined,
        s: "ranked",
        nsfw: search.nsfw,
        limit: MIRROR_PAGE_SIZE,
        offset,
      },
    });

    const res = await fetch(url);

    if (!res.ok) {
      let errorMessage = `Code ${res.status}`;

      try {
        errorMessage += `: ${await res.text()}`;
      } catch (error) {}

      throw new Error(errorMessage);
    }

    const page: BeatmapSet[] = await res.json();

    offset += page.length;

    matches.push(...page.filter((set) => matchesMirrorSearch(set, search)));

    if (page.length < MIRROR_PAGE_SIZE) {
      exhausted = true;
      break;
    }
  }

  const beatmapsets = sortMirrorBeatmapSets(
    matches,
    search.sortCriteria,
    search.sortDirection,
  ).slice(0, MIRROR_PAGE_SIZE);

  return {
    beatmapsets,
    search: { sort: `${search.sortCriteria}_${search.sortDirection}` },
    recommended_difficulty: null,
    error: null,
    total: beatmapsets.length,
    cursor: null,
    // Stop paging when nothing matched, so a filter the mirror cannot fill
    // does not keep requesting pages while the user sits at the bottom
    cursor_string: exhausted || beatmapsets.length === 0 ? "" : String(offset),
  };
}

export async function getBeatmapSet(beatmapSetId: number) {
  const url = CATALOG_API_URL
    ? `${CATALOG_API_URL}/s/${beatmapSetId}`
    : queryString.stringifyUrl({
        url: `${BASE_API_URL}/api/getBeatmap`,
        query: { beatmapSetId },
      });

  const beatmapSetRes = await fetch(url);

  if (!beatmapSetRes.ok) {
    const message = await beatmapSetRes.text();

    throw new Error(message);
  }

  const beatmapSet: BeatmapSet = await beatmapSetRes.json();

  return beatmapSet;
}
