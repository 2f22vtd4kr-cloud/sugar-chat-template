import { Link, useLocation } from "wouter";
import { House, Users, MessageSquare, ShoppingBag, Settings, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const { t } = useTranslation();
  const [lightMode, setLightMode] = useState(() => {
    try { return localStorage.getItem("sugar_theme") === "light"; } catch { return false; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("light", lightMode);
    try { localStorage.setItem("sugar_theme", lightMode ? "light" : "dark"); } catch { /* storage unavailable */ }
  }, [lightMode]);

  const navItems = [
    { href: "/", icon: House, label: t("nav.home") },
    { href: "/companions", icon: Users, label: t("nav.explore") },
    { href: "/conversations", icon: MessageSquare, label: t("nav.chats") },
    { href: "/shop", icon: ShoppingBag, label: t("nav.shop") },
    { href: "/settings", icon: Settings, label: t("nav.settings") },
  ];

  return (
    <div className="app-shell min-h-[100dvh] bg-background text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden>
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[350px] opacity-[0.08] rounded-full"
          style={{ background: "radial-gradient(circle, hsl(348 83% 51%) 0%, transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute bottom-24 -right-28 w-72 h-72 opacity-[0.035] rounded-full"
          style={{ background: "radial-gradient(circle, hsl(348 83% 51%) 0%, transparent 70%)", filter: "blur(65px)" }} />
      </div>

      <button type="button" onClick={() => setLightMode((v) => !v)} aria-label={lightMode ? "Switch to dark mode" : "Switch to light mode"}
        className="theme-toggle fixed top-3 right-[max(16px,calc((100vw-448px)/2+16px))] z-[60] w-9 h-9 rounded-full glass-card grid place-items-center text-foreground shadow-lg">
        {lightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>

      <main className="flex-1 pb-[5.5rem] overflow-y-auto overflow-x-hidden">{children}</main>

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
