import MobileNav from "./MobileNav";
import SearchBox from "./SearchBox";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import UserMenu from "./UserMenu";

export default function Topbar() {
  return (
    <header className="flex items-center gap-2 px-4 pt-4 md:gap-4 md:px-8 md:pt-6">
      <MobileNav />
      <SearchBox />
      <ThemeToggle />
      <NotificationBell />
      <UserMenu />
    </header>
  );
}