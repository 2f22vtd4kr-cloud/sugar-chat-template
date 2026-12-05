import { Link, useLocation } from "wouter";
import { House, Users, MessageSquare, ShoppingBag, Settings, MoonStar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { Suspense, lazy } from "react";
import { motion, useReducedMotion } from "framer-motion";

const GlassScene = lazy(() => import("@/components/layout/GlassScene").then((module) => ({ default: module.GlassScene })));

interface AppLayoutProps {
  children: React.ReactNode;
  showNavigation?: boolean;
}

export function AppLayout({ children, showNavigation = true }: AppLayoutProps) {
  const [location] = useLocation();
  const reduceMotion = useReducedMotion();
  const { t } = useTranslation();
  const navItems = [
    { href: "/", icon: House, label: t("nav.home") },
    { href: "/companions", icon: Users, label: t("nav.explore") },
    { href: "/conversations", icon: MessageSquare, label: t("nav.chats") },
    { href: "/tarot", icon: MoonStar, label: "Tarot" },
    { href: "/shop", icon: ShoppingBag, label: t("nav.shop") },
    { href: "/settings", icon: Settings, label: t("nav.settings") },
  ];

  return (
    <div className="app-shell h-dvh bg-background text-foreground flex flex-col max-w-md mx-auto relative overflow-hidden">
      <div className="app-scene-backdrop" aria-hidden="true" />
      <div className="app-noise-overlay" aria-hidden="true" />

      <motion.main key={location} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }} className={`app-route-frame ${showNavigation ? "app-route-frame-nav" : "app-route-frame-full"} flex-1 min-h-0 overflow-hidden`}>
        <div className="app-glass-window">
          <Suspense fallback={<div className="glass-scene" aria-hidden="true" />}>
            <GlassScene reducedMotion={Boolean(reduceMotion)} />
          </Suspense>
          <div className="app-glass-refractor" aria-hidden="true" />
          <div className="app-window-noise" aria-hidden="true" />
          <div className="app-window-content">{children}</div>
        </div>
      </motion.main>

      {showNavigation && <nav aria-label="Main navigation" className="glass-nav app-tab-bar fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 px-2 pb-[max(7px,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around py-1.5">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex-1" aria-current={isActive ? "page" : undefined}>
                <div className={cn("flex flex-col items-center gap-0.5 py-1 transition-colors duration-200", isActive ? "text-primary" : "text-muted-foreground")}>
                  <div className="relative p-1.5 rounded-2xl">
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
      </nav>}
    </div>
  );
}
