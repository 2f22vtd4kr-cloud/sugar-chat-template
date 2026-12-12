import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import "./sugar-navigation.css";

import { ArchiveIcon } from "../icons/navigation/ArchiveIcon";
import { ChatBubblesIcon } from "../icons/navigation/ChatBubblesIcon";
import { TarotDeckIcon } from "../icons/navigation/TarotDeckIcon";
import { ShopJarIcon } from "../icons/navigation/ShopJarIcon";
import { ProfileIcon } from "../icons/navigation/ProfileIcon";

interface AppLayoutProps {
  children: React.ReactNode;
  showNavigation?: boolean;
}

export function AppLayout({ children, showNavigation = true }: AppLayoutProps) {
  const [location] = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { href: "/companions", icon: ArchiveIcon, label: t("nav.explore") },
    { href: "/conversations", icon: ChatBubblesIcon, label: t("nav.chats") },
    { href: "/tarot", icon: TarotDeckIcon, label: "Tarot" },
    { href: "/shop", icon: ShopJarIcon, label: t("nav.shop") },
    { href: "/settings", icon: ProfileIcon, label: "Me" },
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
