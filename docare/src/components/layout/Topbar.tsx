import { Bell, Search } from "lucide-react";
import MobileNav from "./MobileNav";
import ThemeToggle from "./ThemeToggle";

export default function Topbar() {
  return (
    <header className="flex items-center gap-3 px-4 pt-4 md:gap-4 md:px-8 md:pt-6">
      <MobileNav />
      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-white/70 px-4 py-2.5 md:ml-auto md:max-w-sm">
        <Search className="h-4 w-4 shrink-0 text-slate-500" />
        <input
          type="search"
          placeholder="Search..."
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-500"
        />
      </div>
      <ThemeToggle />
      <button className="relative rounded-full p-2 hover:bg-white/70" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-400" />
      </button>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-400 font-semibold text-white">
        M
      </div>
    </header>
  );
}