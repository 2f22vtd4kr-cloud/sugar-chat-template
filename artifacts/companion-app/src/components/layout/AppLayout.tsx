import { Link, useLocation } from "wouter";
import { Users, MessageSquare, ShoppingBag, MoonStar, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTelegram } from "@/context/TelegramContext";
import { Glass } from "glisse";

interface AppLayoutProps {
  children: React.ReactNode;
  showNavigation?: boolean;
}

export function AppLayout({ children, showNavigation = true }: AppLayoutProps) {
  const [location] = useLocation();
  const { t } = useTranslation();
  const { telegramUser } = useTelegram();
  const avatarUrl = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0510-u8Q0IB15UUxgp9FJq5hWCt1c9W5OLu.jpeg";
  const navItems = [
    { href: "/companions", icon: Users, label: t("nav.explore") },
    { href: "/conversations", icon: MessageSquare, label: t("nav.chats") },
    { href: "/tarot", icon: MoonStar, label: "Tarot" },
    { href: "/shop", icon: ShoppingBag, label: t("nav.shop") },
    { href: "/settings", icon: UserRound, label: telegramUser?.first_name ? `${telegramUser.first_name} profile` : "Profile", profile: true },
  ];

  return (
    <div className="app-shell min-h-[100dvh] text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className="relative z-10 flex-1 pb-[5.5rem] overflow-y-auto overflow-x-hidden">{children}</main>

      {showNavigation && <nav aria-label="Main navigation" className="app-tab-bar fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50">
        <div className="app-tab-bar__inner">
          {navItems.map((item) => {
            const isActive = (item.href === "/companions" && (location === "/" || location.startsWith("/companions"))) || (item.href !== "/companions" && location.startsWith(item.href));
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} aria-label={item.label} aria-current={isActive ? "page" : undefined} className={`app-tab-item${isActive ? " is-active" : ""}`}>
              {item.profile ? (
                <span className="profile-avatar-shell" aria-hidden="true">
                  <span className="profile-avatar-source">
                    <img src={avatarUrl} alt="" />
                  </span>
                  <Glass
                    className="profile-avatar-glass"
                    variant="clear"
                    tint="rgba(210, 228, 255, 0.1)"
                    interactive
                  />
                </span>
              ) : <Icon className="app-tab-item__icon" strokeWidth={1.8} />}
            </Link>;
          })}
        </div>
      </nav>}
    </div>
  );
}
