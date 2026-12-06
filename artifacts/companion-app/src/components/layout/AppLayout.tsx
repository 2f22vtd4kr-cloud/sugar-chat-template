import { Link, useLocation } from "wouter";
import { House, Users, MessageSquare, ShoppingBag, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";


interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const { t } = useTranslation();
  const navItems = [
    { href: "/", icon: House, label: t("nav.home") },
    { href: "/companions", icon: Users, label: t("nav.explore") },
    { href: "/conversations", icon: MessageSquare, label: t("nav.chats") },
    { href: "/shop", icon: ShoppingBag, label: t("nav.shop") },
    { href: "/settings", icon: Settings, label: t("nav.settings") },
  ];

  return (
    <div className="app-shell min-h-[100dvh] text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <div className="app-glass-backdrop" aria-hidden="true">
        <span className="app-glass-backdrop__flutes" />
        <span className="app-glass-backdrop__light" />
      </div>

      <main className="relative z-10 flex-1 pb-[5.5rem] overflow-y-auto overflow-x-hidden">{children}</main>

      <nav aria-label="Main navigation" className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 glass-nav px-2 pb-[max(7px,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around py-2">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex-1" aria-current={isActive ? "page" : undefined}>
                <div className={cn("flex flex-col items-center gap-1 py-1 transition-colors duration-200", isActive ? "text-primary" : "text-muted-foreground")}>
                  <div className="relative p-2 rounded-2xl">
                    {isActive && <motion.div layoutId="nav-pill" className="absolute inset-0 rounded-2xl nav-active-glass"
                      transition={{ type: "spring", stiffness: 480, damping: 34 }} />}
                    <Icon className="w-[19px] h-[19px] relative z-10" strokeWidth={isActive ? 2.4 : 1.8} />
                  </div>
                  <span className="text-[9px] font-semibold tracking-wide leading-none">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
