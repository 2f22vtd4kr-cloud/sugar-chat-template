import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import "./sugar-navigation.css";

type SugarNavIconName = "archive" | "chat" | "tarot" | "shop" | "profile";

function SugarNavIcon({ name, className }: { name: SugarNavIconName; className?: string }) {
  const common = { className, viewBox: "0 0 64 64", fill: "currentColor", "aria-hidden": true as const };
  switch (name) {
    case "archive":
      return <svg {...common}>
        <rect x="3" y="3" width="27" height="27" rx="8" />
        <rect x="34" y="3" width="27" height="27" rx="8" />
        <rect x="3" y="34" width="27" height="27" rx="8" />
        <path fillRule="evenodd" d="M47.5 33a14.5 14.5 0 1 1 0 29a14.5 14.5 0 1 1 0 -29ZM39.5 47.5L46 54L56 44L52.5 40.5L46 47L43 44Z" />
      </svg>;
    case "chat":
      return <svg {...common}>
        <path d="M17 5H29A15 15 0 0 1 44 20.5A18.5 18.5 0 0 0 19.5 38V39H14L7 44Q3 46 3.5 42L4.5 34Q2 30 2 24V20A15 15 0 0 1 17 5Z" />
        <path d="M38 24H48A14 14 0 0 1 62 38V40Q62 46 58.5 49.5L60 56Q61 61 56 59L48 54H38A14 14 0 0 1 24 40V38A14 14 0 0 1 38 24Z" />
      </svg>;
    case "tarot":
      return <svg {...common}>
        <g transform="rotate(-6 32 32)">
          <path d="M24 9C24 5.5 27 3 31 3H51A7 7 0 0 1 58 10V44A7 7 0 0 1 51 51H48V20A11 11 0 0 0 37 9Z" />
          <path fillRule="evenodd" d="M17 13H37A7 7 0 0 1 44 20V54A7 7 0 0 1 37 61H17A7 7 0 0 1 10 54V20A7 7 0 0 1 17 13ZM27 25Q29 35 37 37Q29 39 27 49Q25 39 17 37Q25 35 27 25Z" />
        </g>
      </svg>;
    case "shop":
      return <svg {...common}>
        <path d="M19 19V15A13 13 0 0 1 45 15V19H39V15A7 7 0 0 0 25 15V19Z" />
        <path fillRule="evenodd" d="M15 17H49Q55.5 17 56.1 23.5L59 54Q59.7 62 51.5 62H12.5Q4.3 62 5 54L7.9 23.5Q8.5 17 15 17ZM22 29A10 10 0 0 0 42 29A2.75 2.75 0 0 0 36.5 29A4.5 4.5 0 0 1 27.5 29A2.75 2.75 0 0 0 22 29Z" />
      </svg>;
    case "profile":
      return <svg {...common}>
        <circle cx="32" cy="17" r="14.5" />
        <path d="M32 36C48 36 58 44 58 54Q58 62 49 62H15Q6 62 6 54C6 44 16 36 32 36Z" />
      </svg>;
  }
}

interface AppLayoutProps {
  children: React.ReactNode;
  showNavigation?: boolean;
}

export function AppLayout({ children, showNavigation = true }: AppLayoutProps) {
  const [location] = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { href: "/companions", icon: "archive" as const, label: t("nav.explore") },
    { href: "/conversations", icon: "chat" as const, label: t("nav.chats") },
    { href: "/tarot", icon: "tarot" as const, label: "Tarot" },
    { href: "/shop", icon: "shop" as const, label: t("nav.shop") },
    { href: "/settings", icon: "profile" as const, label: "Me" },
  ];

  return (
    <div className="app-shell min-h-[100dvh] text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className={`relative flex-1 ${showNavigation ? "pb-[5.5rem]" : "pb-4"} overflow-y-auto overflow-x-hidden`}>{children}</main>

      {showNavigation && <nav aria-label="Main navigation" className="app-tab-bar fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50">
        <div className="app-tab-bar__inner">
          {navItems.map((item) => {
            const isActive = (item.href === "/companions" && (location === "/" || location.startsWith("/companions"))) || (item.href !== "/companions" && location.startsWith(item.href));
            const iconName = item.icon;
            return <Link key={item.href} href={item.href} aria-label={item.label} aria-current={isActive ? "page" : undefined} className={`app-tab-item${isActive ? " is-active" : ""}`}>
              <SugarNavIcon name={iconName} className="app-tab-item__icon" />
            </Link>;
          })}
        </div>
      </nav>}
    </div>
  );
}
