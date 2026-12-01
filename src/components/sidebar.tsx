import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/stores/gameStore";
import FiltersTab from "./filters/filtersTab";
import KeybindsTab from "./keybinds/keybindsTab";
import ModsTab from "./mods/modsTab";
import SettingsTab from "./settings/settingsTab";

const panelClass = "surface hairline border-white/5 shadow-2xl";
const scrollClass = "scrollbar scrollbar-track-card overflow-auto p-4 sm:p-5";

const SidebarContent = ({ className }: { className?: string }) => {
  const beatmapId = useGameStore.use.beatmapId();

  return (
    <>
      <Tabs
        defaultValue="filters"
        className={cn(
          "flex h-full flex-col gap-3",
          !!beatmapId && "hidden",
          className,
        )}
      >
        <TabsList className="grid h-10 grid-cols-4 rounded-xl border border-white/5 bg-white/5 p-1">
          <TabsTrigger
            value="filters"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg text-xs font-semibold data-[state=active]:shadow-sm"
          >
            Filters
          </TabsTrigger>
          <TabsTrigger
            value="mods"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg text-xs font-semibold data-[state=active]:shadow-sm"
          >
            Mods
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg text-xs font-semibold data-[state=active]:shadow-sm"
          >
            Settings
          </TabsTrigger>
          <TabsTrigger
            value="keybinds"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg text-xs font-semibold data-[state=active]:shadow-sm"
          >
            Keybinds
          </TabsTrigger>
        </TabsList>

        <TabsContent value="filters" className="h-0 grow">
          <Card
            className={cn(
              "flex max-h-full flex-col overflow-hidden",
              panelClass,
            )}
          >
            <CardContent className={cn(scrollClass)}>
              <FiltersTab />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mods" className="h-0 grow">
          <Card
            className={cn(
              "flex max-h-full flex-col overflow-hidden",
              panelClass,
            )}
          >
            <CardContent className={cn(scrollClass)}>
              <ModsTab />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="h-0 grow">
          <Card
            className={cn("flex h-full flex-col overflow-hidden", panelClass)}
          >
            <CardContent className="relative flex max-h-full flex-col overflow-hidden p-0">
              <SettingsTab />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keybinds" className="h-0 grow">
          <Card
            className={cn(
              "flex max-h-full flex-col overflow-hidden",
              panelClass,
            )}
          >
            <CardContent className={cn(scrollClass)}>
              <KeybindsTab />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default SidebarContent;
