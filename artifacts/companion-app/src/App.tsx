import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/context/TelegramContext";
import { NsfwModal } from "@/components/NsfwModal";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { applySugarTheme } from "@/lib/theme";
import { AlertCircle, LoaderCircle } from "lucide-react";
import "@/matte-redesign.css";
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
                background: "rgba(225,29,72,0.12)",
                border: "1px solid rgba(225,29,72,0.25)",
              }}
            >
              <AlertCircle className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
            <h2 className="font-serif font-bold text-xl text-foreground">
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
            className="px-8 py-3 rounded-2xl text-sm font-semibold text-white"
            style={{
              background: "#ededed",
              color: "#111",
              boxShadow: "none",
            }}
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
const ADULT_KEY = "sugar_adult_confirmed";

function NsfwGate({ children }: { children: ReactNode }) {
  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const qc = useQueryClient();
  const [localConfirmed, setLocalConfirmed] = useState(() => {
    try {
      return localStorage.getItem(ADULT_KEY) === "1";
    } catch {
      return false;
    }
  });

  // Keep the age gate as the first screen while the profile is loading.
  // A local confirmation is a UI fallback; protected APIs must still enforce
  // any server-side age policy independently.
  const confirmed = Boolean(user?.adultConfirmed || localConfirmed);

  // Remember a server-side confirmation so returning users skip the gate
  // immediately instead of seeing it while their profile loads.
  useEffect(() => {
    if (!user?.adultConfirmed) return;
    try {
      localStorage.setItem(ADULT_KEY, "1");
    } catch {
      /* storage unavailable */
    }
  }, [user?.adultConfirmed]);

  if (!confirmed) {
    return (
      <NsfwModal
        onConfirm={async () => {
          try {
            const response = await fetch(
              `${import.meta.env.BASE_URL}api/users/me`,
              {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ adultConfirmed: true }),
              },
            );
            if (!response.ok) {
              console.warn(
                "[NsfwGate] server did not persist confirmation",
                response.status,
              );
            }
          } catch (err) {
            console.warn("[NsfwGate] could not persist confirmation", err);
          }

          // The user has explicitly confirmed. Keep the UI usable if the
          // profile API is temporarily unavailable, and retry server sync
          // through the normal query lifecycle.
          try {
            localStorage.setItem(ADULT_KEY, "1");
          } catch {
            /* storage unavailable */
          }
          setLocalConfirmed(true);
          await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        }}
      />
    );
  }

  return <>{children}</>;
}

// ── Onboarding Gate ──────────────────────────────────────────────────────────
function OnboardingGate({ children }: { children: ReactNode }) {
  const { data: user } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });

  const storageKey = user?.telegramId
    ? `sugar_onboarded_${user.telegramId}`
    : null;
  const alreadyOnboarded = storageKey
    ? localStorage.getItem(storageKey) === "1"
    : true;

  const [done, setDone] = useState(alreadyOnboarded);

  if (!done && user) {
    return (
      <Onboarding
        firstName={user.firstName ?? "there"}
        credits={user.credits}
        onComplete={() => {
          if (storageKey) localStorage.setItem(storageKey, "1");
          setDone(true);
        }}
      />
    );
  }

  return <>{children}</>;
}

function RouteLoading() {
  return (
    <div
      className="min-h-[46vh] grid place-items-center"
      role="status"
      aria-label="Loading screen"
    >
      <LoaderCircle className="w-5 h-5 text-muted-foreground animate-spin" aria-hidden="true" />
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
          <TelegramProvider>
            <NsfwGate>
              <Suspense fallback={<RouteLoading />}>
                <OnboardingGate>
                  <WouterRouter
                    base={import.meta.env.BASE_URL.replace(/\/$/, "")}
                  >
                    <AppErrorBoundary>
                      <Router />
                    </AppErrorBoundary>
                  </WouterRouter>
                </OnboardingGate>
              </Suspense>
            </NsfwGate>
          </TelegramProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}

export default App;
