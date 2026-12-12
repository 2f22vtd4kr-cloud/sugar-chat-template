import { Link, useLocation } from "wouter";
import { UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import "./sugar-navigation.css";

function ChatBubblesIcon({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M13.2 3.1c-5.55 0-9.65 3.77-9.65 8.45 0 2.13.9 4.08 2.47 5.55l-1.1 3.34a.83.83 0 0 0 1.08 1.02l3.83-1.39c1.03.34 2.17.52 3.37.52 5.55 0 9.65-3.77 9.65-8.45S18.75 3.1 13.2 3.1Z"
        fill="currentColor"
      />
      <path
        d="M18.8 17.2c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5-2 4.5-4.5 4.5c-.55 0-1.08-.1-1.57-.28l-1.77.68.42-1.68a4.46 4.46 0 0 1-1.58-3.22Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CompanionsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
      <circle cx="10.2" cy="8.6" r="4.2" />
      <path d="M2.8 22.6c0-4 3.1-7 7.4-7s7.4 3 7.4 7c0 .9-.7 1.6-1.6 1.6H4.4c-.9 0-1.6-.7-1.6-1.6Z" />
      <circle cx="19" cy="8.2" r="3.5" opacity="0.7" />
      <path d="M18.6 14.2c3.2.1 5.6 2.4 5.6 5.5v.4c0 .7-.6 1.3-1.3 1.3h-4.2c.2-.6.3-1.2.3-1.9 0-2.2-.9-4.1-2.4-5.3Z" opacity="0.7" />
    </svg>
  );
}

function TarotDeckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="5.4" y="3.6" width="12.4" height="20.8" rx="2.4" transform="rotate(-8 11.6 14)" stroke="currentColor" strokeWidth="1.9" />
      <rect x="10.2" y="4.4" width="12.4" height="20.8" rx="2.4" transform="rotate(8 16.4 14.8)" fill="currentColor" />
      <path d="m16.4 11.6.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9.9-2Z" fill="#161617" />
    </svg>
  );
}

function ShopIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M5.6 9.6h16.8l.9 12.2c.1 1.4-1 2.6-2.4 2.6H7.1c-1.4 0-2.5-1.2-2.4-2.6l.9-12.2Z" fill="currentColor" />
      <path d="M9.6 10V7.8a4.4 4.4 0 0 1 8.8 0V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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
  const { photoUrl, telegramUser } = useTelegram();
  const navItems = [
    { href: "/companions", icon: CompanionsIcon, label: t("nav.explore") },
    { href: "/conversations", icon: ChatBubblesIcon, label: t("nav.chats") },
    { href: "/tarot", icon: TarotDeckIcon, label: "Tarot" },
    { href: "/shop", icon: ShopIcon, label: t("nav.shop") },
    { href: "/settings", icon: UserRound, label: telegramUser?.first_name ? `${telegramUser.first_name} profile` : "Profile", profile: true },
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
              {item.profile ? <span className="profile-avatar" aria-hidden="true">{photoUrl ? <img src={photoUrl} alt="" /> : <UserRound size={21} strokeWidth={1.8} />}</span> : <Icon className="app-tab-item__icon" />}
            </Link>;
          })}
        </div>
      </nav>}
    </div>
  );
}
