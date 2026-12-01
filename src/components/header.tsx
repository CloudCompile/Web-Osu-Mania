import AddBeatmapsButton from "@/components/upload/addBeatmapsButton";
import { useIsOnline } from "@/hooks/useIsOnline";
import { Link } from "@tanstack/react-router";
import { GlobeOff } from "lucide-react";
import ManiaIcon from "./maniaIcon";
import MobileSidebar from "./mobileSidebar";
import NavLink from "./navLink";
import SocialButtons from "./socialButtons";

const navLinkClass =
  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/5 data-[status=active]:bg-primary/15";

const Header = () => {
  const isOnline = useIsOnline();

  return (
    <header className="bg-background/70 sticky top-0 z-20 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-475 items-center justify-between gap-4 px-2 sm:px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link to={"/"} className="group flex shrink-0 items-center gap-2.5">
            <ManiaIcon
              difficultyRating={6}
              className="shrink-0 transition-transform duration-300 group-hover:scale-110"
            />
            <span className="hidden text-[1.05rem] font-bold tracking-tight min-[470px]:flex">
              Web osu!mania
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            <NavLink
              to="/"
              viewTransition={{ types: ["fade"] }}
              className={navLinkClass}
            >
              Play
            </NavLink>
            <NavLink
              to="/faq"
              viewTransition={{ types: ["fade"] }}
              className={navLinkClass}
            >
              FAQ
            </NavLink>
            <NavLink
              to="/updates"
              viewTransition={{ types: ["fade"] }}
              className={navLinkClass}
            >
              Updates
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {!isOnline && (
            <div
              title="You're offline. Your local beatmap library still works."
              className="flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[0.7rem] font-semibold text-amber-300"
            >
              <GlobeOff className="size-3.5" />
              <span className="hidden sm:inline">Offline</span>
            </div>
          )}

          <AddBeatmapsButton />

          <SocialButtons className="hidden lg:block" />

          <MobileSidebar />
        </div>
      </div>

      <div className="via-primary/40 pointer-events-none h-px w-full bg-gradient-to-r from-transparent to-transparent" />
    </header>
  );
};

export default Header;
