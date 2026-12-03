import { Bell, Search } from "lucide-react";

export default function Topbar() {
  return (
    <header className="flex items-center justify-end gap-4 px-4 pt-4 md:px-8 md:pt-6">
      <div className="flex w-full max-w-sm items-center gap-2 rounded-xl bg-white/70 px-4 py-2.5">
        <Search className="h-4 w-4 text-slate-500" />
        <input
          type="search"
          placeholder="Search..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
        />
      </div>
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