import { Link, useLocation } from "wouter";
import { Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import "./sugar-navigation.css";

function ChatBubblesIcon({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M13.2 3.1c-5.55 0-9.65 3.77-9.65 8.45 0 2.13.9 4.08 2.47 5.55l-1.1 3.34a.83.83 0 0 0 1.08 1.02l3.83-1.39c1.03.34 2.17.52 3.37.52 5.55 0 9.65-3.77 9.65-8.45S18.75 3.1 13.2 3.1Z"
        fill="currentColor"
      />
      <path
        d="M20.9 12.2a6.6 6.6 0 1 1-3.4 12.3l-3.1 1.2.8-3.1a6.6 6.6 0 0 1 5.7-10.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function TarotDeckIcon({ className, strokeWidth = 1.8 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <rect x="8.1" y="2.9" width="12.1" height="21.1" rx="2.2" transform="rotate(8 14.15 13.45)" />
        <rect x="5.1" y="4.1" width="12.1" height="21.1" rx="2.2" transform="rotate(-8 11.15 14.65)" />
        <path d="m11.2 11.2.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8.8-1.7Z" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

function PersonalPageIcon({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10.5" cy="8.2" r="4.2" />
        <path d="M2.8 24.6c.6-4.7 3.7-7.6 7.7-7.6s7.1 2.9 7.7 7.6" />
      </g>
      <text x="17.6" y="16.8" fill="currentColor" fontSize="7.6" fontWeight="700" letterSpacing="-.2">me</text>
    </svg>
  );
}

function ShopBagIcon({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4.2" y="7.4" width="19.6" height="17.4" rx="3.6" />
        <path d="M10.2 13.6c.9 2.1 6.7 2.1 7.6 0" />
      </g>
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
    { href: "/companions", icon: Users, label: t("nav.explore") },
    { href: "/conversations", icon: ChatBubblesIcon, label: t("nav.chats") },
    { href: "/tarot", icon: TarotDeckIcon, label: "Tarot" },
    { href: "/shop", icon: ShopBagIcon, label: t("nav.shop") },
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
              <Icon className="app-tab-item__icon" strokeWidth={1.8} />
            </Link>;
          })}
        </div>
      </nav>}
    </div>
  );
}
