import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import "./sugar-navigation.css";

type NavIconProps = { className?: string; strokeWidth?: number };

function CompanionIcon({ className }: NavIconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M12.1 4.1a6.1 6.1 0 1 0 0 12.2 6.1 6.1 0 0 0 0-12.2Z" fill="currentColor" />
      <path d="M1.8 27.3c.5-5.2 4.6-8.7 10.3-8.7 3.1 0 5.7 1.1 7.5 3.1-1.1 1.4-1.7 3.1-1.7 5.1v.5H1.8Z" fill="currentColor" />
      <path d="M22.2 7.1a4.9 4.9 0 1 1-2.1 9.3 8.1 8.1 0 0 0 1.2-4.3c0-1.4-.3-2.7-.9-3.8.6-.8 1.2-1.2 1.8-1.2Z" fill="currentColor" opacity=".58" />
      <path d="M20.5 19.1c4.8-.4 8.1 2.5 8.9 7.1h-9.2c-.1-2.7-.9-4.9-2.4-6.5.8-.3 1.7-.5 2.7-.6Z" fill="currentColor" opacity=".58" />
    </svg>
  );
}

function ChatBubblesIcon({ className }: NavIconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M4 5.1h14.2a6 6 0 0 1 6 6v4.1a6 6 0 0 1-6 6h-5.1l-5.7 4.1.9-4.3A6 6 0 0 1 4 15.3V11a6 6 0 0 1 0-5.9Z" fill="currentColor" opacity=".72" />
      <path d="M15.2 12.1h12.7a3.9 3.9 0 0 1 3.9 3.9v4.1a3.9 3.9 0 0 1-3.9 3.9h-1.6l.7 3.1-4.5-3.1h-7.3a3.9 3.9 0 0 1-3.9-3.9V16a3.9 3.9 0 0 1 3.9-3.9Z" fill="currentColor" />
    </svg>
  );
}

function TarotDeckIcon({ className }: NavIconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="12.1" y="3.2" width="14.1" height="23.1" rx="2.8" transform="rotate(7 19.15 14.75)" opacity=".62" />
        <rect x="5.4" y="5.1" width="14.1" height="23.1" rx="2.8" transform="rotate(-7 12.45 16.65)" />
      </g>
      <path d="m12.1 11.1 1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2 1.2-2.6Z" fill="currentColor" />
    </svg>
  );
}

function ShopJarIcon({ className }: NavIconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M8.1 4.5h15.8M10.2 8.2h11.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity=".82" />
      <path d="M6.2 12.2h19.6l-1.4 14.2a3.1 3.1 0 0 1-3.1 2.8H10.7a3.1 3.1 0 0 1-3.1-2.8L6.2 12.2Z" fill="currentColor" />
      <path d="M9.2 16.1h13.6" stroke="#171719" strokeWidth="1.2" strokeLinecap="round" opacity=".28" />
    </svg>
  );
}

function PersonalPageIcon({ className }: NavIconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="11.4" cy="8.4" r="5.2" fill="currentColor" />
      <path d="M2.1 27.5c.5-5.7 4.1-9.3 9.3-9.3s8.8 3.6 9.3 9.3H2.1Z" fill="currentColor" />
      <text x="20.1" y="17.2" fill="currentColor" fontSize="7.3" fontWeight="700" letterSpacing="-.25">me</text>
    </svg>
  );
}

interface AppLayoutProps {
  children: React.ReactNode;
  showNavigation?: boolean;
}

export function AppLayout({ children, showNavigation = true }: AppLayoutProps) {
  const [location] = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { href: "/companions", icon: CompanionIcon, label: t("nav.explore") },
    { href: "/conversations", icon: ChatBubblesIcon, label: t("nav.chats") },
    { href: "/tarot", icon: TarotDeckIcon, label: "Tarot" },
    { href: "/shop", icon: ShopJarIcon, label: t("nav.shop") },
    { href: "/settings", icon: PersonalPageIcon, label: "Me" },
  ];

  return (
    <div className="app-shell min-h-[100dvh] text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className={`relative flex-1 ${showNavigation ? "pb-[5.5rem]" : "pb-4"} overflow-y-auto overflow-x-hidden`}>{children}</main>

      {showNavigation && <nav aria-label="Main navigation" className="app-tab-bar fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50">
        <div className="app-tab-bar__inner">
          {navItems.map((item) => {
            const isActive = (item.href === "/companions" && (location === "/" || location.startsWith("/companions"))) || (item.href !== "/companions" && location.startsWith(item.href));
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} aria-label={item.label} aria-current={isActive ? "page" : undefined} className={`app-tab-item${isActive ? " is-active" : ""}`}>
              <Icon className="app-tab-item__icon" />
            </Link>;
          })}
        </div>
      </nav>}
    </div>
  );
}
