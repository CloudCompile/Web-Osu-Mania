import {
  CATEGORIES,
  CUSTOM_CATEGORIES,
  DEFAULT_CATEGORY,
  parseCategoryParam,
} from "@/lib/searchParams/categoryParam";
import {
  DEFAULT_SORT_CRITERIA,
  DEFAULT_SORT_DIRECTION,
} from "@/lib/searchParams/sortParam";
import { cn } from "@/lib/utils";
import { Link, useSearch } from "@tanstack/react-router";
import { HardDrive, Upload } from "lucide-react";
import { useSettingsStore } from "../../stores/settingsStore";

const pillClass = (isActive: boolean) =>
  cn(
    "flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold transition-colors",
    isActive
      ? "border-primary/60 bg-primary/20 text-primary"
      : "text-muted-foreground border-white/5 bg-white/[0.03] hover:border-white/15 hover:text-foreground",
  );

const CategoryFilter = ({ className }: { className?: string }) => {
  const search = useSearch({ from: "/" });
  const categoryParam = parseCategoryParam(
    typeof search.category === "string" ? search.category : undefined,
  );
  const storeDownloadedBeatmaps = useSettingsStore(
    (settings) => settings.storeDownloadedBeatmaps,
  );

  return (
    <>
      <div className={cn(className)}>
        <span className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">
          Categories
        </span>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {CATEGORIES.map((category) => {
            const newSearch = {
              ...search,
              category: category === DEFAULT_CATEGORY ? undefined : category,
              ...(CUSTOM_CATEGORIES.includes(categoryParam) && {
                sortCriteria: DEFAULT_SORT_CRITERIA,
                sortDirection: DEFAULT_SORT_DIRECTION,
              }),
            };

            return (
              <Link
                key={category}
                to="/"
                search={newSearch}
                preloadDelay={0}
                className={pillClass(categoryParam === category)}
              >
                {category}
              </Link>
            );
          })}

          <Link
            to="/"
            search={{
              ...search,
              category: "Local",
              sortCriteria: undefined,
              sortDirection: undefined,
              collection: undefined,
            }}
            preloadDelay={0}
            className={pillClass(categoryParam === "Local")}
          >
            <Upload className="size-3" />
            Local
          </Link>

          {storeDownloadedBeatmaps && (
            <Link
              to="/"
              search={{
                ...search,
                category: "Stored",
                sortCriteria: "Date Saved",
                sortDirection: "desc",
                collection: undefined,
              }}
              preloadDelay={0}
              className={pillClass(categoryParam === "Stored")}
            >
              <HardDrive className="size-3" />
              Stored
            </Link>
          )}
        </div>
      </div>
    </>
  );
};

export default CategoryFilter;
