import { parseKeysParam } from "@/lib/searchParams/keysParam";
import { cn } from "@/lib/utils";
import { Route } from "@/routes";
import { Link, useSearch } from "@tanstack/react-router";

export const keys = Array.from({ length: 18 }, (_, i) => i + 1);

const KeysFilter = ({ className }: { className?: string }) => {
  const search = useSearch({ from: Route.fullPath });
  const keysParam = parseKeysParam(
    typeof search.keys === "string" ? search.keys : undefined,
  );

  return (
    <>
      <div className={cn(className)}>
        <span className="text-muted-foreground text-xs font-semibold tracking-[0.12em] uppercase">
          Mode
        </span>

        <div className={"mt-2 grid grid-cols-6 gap-1.5"}>
          {keys
            .map((key) => key.toString())
            .map((key: string) => {
              const isActive = keysParam.includes(key);

              let newKeysParam: string[] = [];
              if (isActive) {
                newKeysParam = keysParam.filter((item) => item !== key);
              } else {
                newKeysParam = [...keysParam, key];
              }

              return (
                <Link
                  key={key}
                  to={Route.fullPath}
                  search={{
                    ...search,
                    keys:
                      newKeysParam.length > 0
                        ? newKeysParam.join(",")
                        : undefined,
                  }}
                  preloadDelay={0}
                  className={cn(
                    "flex h-7 items-center justify-center rounded-lg border text-[0.7rem] font-bold tabular-nums transition-colors",
                    isActive
                      ? "border-primary/60 bg-primary/20 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.25)]"
                      : "text-muted-foreground hover:text-foreground border-white/5 bg-white/[0.03] hover:border-white/15",
                  )}
                >
                  {key}K
                </Link>
              );
            })}
        </div>
      </div>
    </>
  );
};

export default KeysFilter;
