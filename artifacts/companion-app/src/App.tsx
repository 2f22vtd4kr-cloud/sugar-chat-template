import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AlertCircle } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/context/TelegramContext";
import { NsfwModal } from "@/components/NsfwModal";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { applySugarTheme } from "@/lib/theme";
// Keep the protected opening gate and shared shell in the initial bundle;
// load destination screens only when a user actually navigates to them.
const NotFound = lazy(() => import("@/pages/not-found"));
const Companions = lazy(() => import("@/pages/Companions"));
const CompanionProfile = lazy(() => import("@/pages/CompanionProfile"));
const Conversations = lazy(() => import("@/pages/Conversations"));
const Credits = lazy(() => import("@/pages/Credits"));
const Settings = lazy(() => import("@/pages/Settings"));
const Plans = lazy(() => import("@/pages/Plans"));
const ConversationDetail = lazy(() => import("@/pages/ConversationDetail"));
const TarotPage = lazy(() => import("@/pages/Tarot"));
const TarotHome = lazy(() => import("@/pages/TarotHome"));
const TarotLibrary = lazy(() => import("@/pages/TarotLibrary"));
const ShopPage = lazy(() => import("@/pages/Shop"));
const InventoryPage = lazy(() => import("@/pages/Inventory"));
const AdminPage = lazy(() => import("@/pages/Admin"));
const Onboarding = lazy(() => import("@/pages/Onboarding"));
const LegalPage = lazy(() => import("@/pages/Legal"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

// ── React Error Boundary ─────────────────────────────────────────────────────
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[AppErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 px-6">
          <div className="text-center">
            <div
              className="inline-flex w-16 h-16 rounded-3xl items-center justify-center mb-4"
              style={{
                background: "#242426",
                border: "0",
                boxShadow: "none",
              }}
            >
              <AlertCircle size={28} strokeWidth={1.5} className="text-muted-foreground" />
            </div>
            <h2 className="font-sans font-semibold text-xl text-foreground">
              Something went wrong
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-xs">
              {this.state.error?.message ?? "An unexpected error occurred"}
            </p>
          </div>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            className="px-8 py-3 rounded-lg text-sm font-medium"
            style={{ background: "#e4e4e6", color: "#111", border: "0", boxShadow: "none" }}
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── NSFW Gate ────────────────────────────────────────────────────────────────
const LEGAL_TERMS_VERSION = "2026-12-11";

function NsfwGate({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const qc = useQueryClient();
  // Keep the gate dismissed as soon as the server acknowledges acceptance.
  // The query refetch below refreshes the canonical user record; it should not
  // be the thing that decides whether the just-accepted screen can close.
  const [acceptedThisSession, setAcceptedThisSession] = useState(false);
  // A browser flag must never bypass the server-side age and terms record.
  // Existing users are asked to accept again when the legal version changes.
  const confirmed = acceptedThisSession || Boolean(
    user?.adultConfirmed && user?.termsVersion === LEGAL_TERMS_VERSION && user?.termsAcceptedAt,
  );

  // Legal documents must remain readable before a user accepts the terms.
  if (!confirmed && location.startsWith("/legal/")) return <>{children}</>;

  if (!confirmed) {
    return (
      <NsfwModal
        onConfirm={async () => {
          const response = await fetch(
            `${import.meta.env.BASE_URL}api/users/me`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ adultConfirmed: true, termsVersion: LEGAL_TERMS_VERSION }),
            },
          );
          const result = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(result.error ?? "We couldn't save your acceptance. Please try again.");
          }
          // PATCH /users/me returns the authoritative serialized user. Update
          // the cache immediately and close the gate on this acknowledged write,
          // rather than depending on a second GET to win a timing/cache race.
          if (
            !result.adultConfirmed ||
            result.termsVersion !== LEGAL_TERMS_VERSION ||
            !result.termsAcceptedAt
          ) {
            throw new Error("Your acceptance was not saved. Please try again.");
          }
          qc.setQueryData(getGetMeQueryKey(), result);
          setAcceptedThisSession(true);
          void qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        }}
      />
    );
  }

  return <>{children}</>;
}

// ── Onboarding Gate ──────────────────────────────────────────────────────────
function OnboardingGate({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const storageKey = user?.telegramId ? `sugar_vivienne_offer_dismissed_20261212_${user.telegramId}` : null;
  const [done, setDone] = useState<boolean | null>(null);

  useEffect(() => {
    if (!storageKey) return;
    setDone(localStorage.getItem(storageKey) === "1");
  }, [storageKey]);

  const dismissOffer = useCallback(() => {
    if (storageKey) localStorage.setItem(storageKey, "1");
    setDone(true);
  }, [storageKey]);

  return (
    <>
      {children}
      {!location.startsWith("/legal/") && done === false && user && (
        <Onboarding onComplete={dismissOffer} onDismiss={dismissOffer} />
      )}
    </>
  );
}

function RouteLoading() {
  return (
    <div
      className="min-h-[46vh] grid place-items-center"
      role="status"
      aria-label="Loading screen"
    >
      <span className="h-2.5 w-2.5 rounded-full bg-[#a4a4a8]" />
    </div>
  );
}

// ── Router ────────────────────────────────────────────────────────────────────
function Router() {
  return (
    <div className="app-root">
      <div className="app-route-content">
        <Suspense fallback={<RouteLoading />}>
          <Switch>
            <Route path="/" component={Companions} />
            <Route path="/companions/:companionId">{(params) => <CompanionProfile companionId={params.companionId} />}</Route>
            <Route path="/companions" component={Companions} />
            <Route path="/conversations" component={Conversations} />
            <Route path="/conversations/:companionId">
              {(params) => (
                <ConversationDetail companionId={params.companionId} />
              )}
            </Route>
            <Route path="/tarot/library" component={TarotLibrary} />
            <Route path="/tarot/:companionId">
              {(params) => <TarotPage companionId={params.companionId} />}
            </Route>
            <Route path="/tarot" component={TarotHome} />
            <Route path="/shop" component={ShopPage} />
            <Route path="/inventory" component={InventoryPage} />
            <Route path="/credits" component={Credits} />
            <Route path="/plans" component={Plans} />
            <Route path="/settings" component={Settings} />
            <Route path="/legal/:document">{(params) => <LegalPage document={params.document} />}</Route>
            <Route path="/admin" component={AdminPage} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
function App() {
  // Apply the saved appearance before any route (including immersive Tarot) paints.
  useLayoutEffect(() => {
    applySugarTheme("black");
  }, []);

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <MotionConfig transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
          <TelegramProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <NsfwGate>
                <Suspense fallback={<RouteLoading />}>
                  <OnboardingGate>
                    <AppErrorBoundary>
                      <Router />
                    </AppErrorBoundary>
                  </OnboardingGate>
                </Suspense>
              </NsfwGate>
            </WouterRouter>
          </TelegramProvider>
          </MotionConfig>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}

export default App;
