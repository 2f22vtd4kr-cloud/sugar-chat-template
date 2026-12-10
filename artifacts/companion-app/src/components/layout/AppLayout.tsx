import { Link, useLocation } from "wouter";
import { Users, MessageSquare, ShoppingBag, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";

function TarotFanIcon({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 28 26" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="2.7" y="5.3" width="12.2" height="17.2" rx="2" transform="rotate(-17 2.7 5.3)" /><rect x="8" y="3.6" width="12.2" height="17.2" rx="2" /><rect x="13.1" y="5.3" width="12.2" height="17.2" rx="2" transform="rotate(17 13.1 5.3)" /></g></svg>;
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
    { href: "/companions", icon: Users, label: t("nav.explore") },
    { href: "/conversations", icon: MessageSquare, label: t("nav.chats") },
    { href: "/tarot", icon: TarotFanIcon, label: "Tarot" },
    { href: "/shop", icon: ShoppingBag, label: t("nav.shop") },
    { href: "/settings", icon: UserRound, label: telegramUser?.first_name ? `${telegramUser.first_name} profile` : "Profile", profile: true },
  ];

  return (
    <div className="app-shell min-h-[100dvh] text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className={`relative z-10 flex-1 ${showNavigation ? "pb-[5.5rem]" : "pb-4"} overflow-y-auto overflow-x-hidden`}>{children}</main>

      {showNavigation && <nav aria-label="Main navigation" className="app-tab-bar fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50">
        <div className="app-tab-bar__inner">
          {navItems.map((item) => {
            const isActive = (item.href === "/companions" && (location === "/" || location.startsWith("/companions"))) || (item.href !== "/companions" && location.startsWith(item.href));
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} aria-label={item.label} aria-current={isActive ? "page" : undefined} className={`app-tab-item${isActive ? " is-active" : ""}`}>
              {item.profile ? <span className="profile-avatar" aria-hidden="true">{photoUrl ? <img src={photoUrl} alt="" /> : <Icon size={21} strokeWidth={1.8} />}</span> : <Icon className="app-tab-item__icon" strokeWidth={1.8} />}
            </Link>;
          })}
        </div>
      </nav>}
    </div>
  );
}
