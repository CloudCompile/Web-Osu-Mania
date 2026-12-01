import { cn } from "@/lib/utils";
import { Route } from "@/routes";
import { useNavigate } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { Button } from "../ui/button";

const SearchFilter = ({
  initialQuery,
  className,
}: {
  initialQuery: string;
  className?: string;
}) => {
  const navigate = useNavigate({ from: Route.fullPath });
  const [query, setQuery] = useState(initialQuery);

  const submit = (e?: ChangeEvent) => {
    e?.preventDefault();

    navigate({
      search: (prev) => {
        const newSearch = { ...prev };

        // If adding query, change sort by to descending relevance
        if (query && !prev.q) {
          newSearch.sortCriteria = "relevance";
          newSearch.sortDirection = "desc";
        }

        // If removing query, change sort by to descending ranked date
        if (prev.q && !query) {
          newSearch.sortCriteria = "ranked";
          newSearch.sortDirection = "desc";
        }

        if (query) {
          newSearch.q = query;
        } else {
          newSearch.q = undefined;
        }

        return newSearch;
      },
    });
  };

  return (
    <form onSubmit={submit} className={cn(className)}>
      <span className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">
        Search
      </span>

      <div className="mt-2 flex items-center gap-2">
        <div className="relative grow">
          <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            id="search"
            type="text"
            aria-label="Search beatmaps"
            placeholder="Song, artist, mapper..."
            value={query}
            onChange={({ target }) => setQuery(target.value)}
            className="bg-background/60 focus-visible:border-primary/60 focus-visible:ring-primary/20 h-10 w-full rounded-xl border border-white/10 pr-3 pl-9 text-sm transition outline-none focus-visible:ring-2"
          />
        </div>

        <Button
          type="submit"
          size={"icon"}
          className="h-10 w-10 shrink-0 rounded-xl"
        >
          <SearchIcon className="size-4" />
        </Button>
      </div>
    </form>
  );
};

export default SearchFilter;
