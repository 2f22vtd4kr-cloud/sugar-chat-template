import React, { createContext, useContext, useEffect, useState } from "react";

interface TelegramUser {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

interface TelegramContextValue {
  initData: string;
  telegramUser: TelegramUser | null;
  photoUrl: string | null;
  isPremium: boolean;
  isReady: boolean;
  adultConfirmed: boolean;
  setAdultConfirmed: (v: boolean) => void;
  haptic: (type?: "light" | "medium" | "heavy" | "soft" | "rigid") => void;
}

const TelegramContext = createContext<TelegramContextValue | undefined>(undefined);

function parseTelegramUser(initData: string): TelegramUser | null {
  try {
    const params = new URLSearchParams(initData);
    const userStr = params.get("user");
    if (!userStr) return null;
    // URLSearchParams.get already percent-decodes the value. Decoding again
    // can corrupt valid JSON when a Telegram profile field contains a percent.
    return JSON.parse(userStr) as TelegramUser;
  } catch {
    return null;
  }
}

// Attach Telegram credentials only to this app's own API. The previous
// blanket fetch override also sent signed initData to external origins.
let _initData = "";
const originalFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  if (_initData) {
    let isSameOriginApi = false;
    try {
      const requestUrl = input instanceof Request ? input.url : String(input);
      const target = new URL(requestUrl, window.location.href);
      isSameOriginApi = target.origin === window.location.origin && /\/api(?:\/|$)/.test(target.pathname);
    } catch {
      // Invalid or non-URL fetch inputs receive no Telegram credentials.
    }

    if (isSameOriginApi) {
      const headers = new Headers(input instanceof Request ? input.headers : undefined);
      new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
      if (!headers.has("x-telegram-init-data")) {
        headers.set("x-telegram-init-data", _initData);
      }
      init = { ...init, headers };
    }
  }
  return originalFetch(input, init);
};

export function TelegramProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [initData, setInitData] = useState("");
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [adultConfirmed, setAdultConfirmed] = useState(false);

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    let data = "";

    if (tg) {
      tg.ready();
      tg.expand();
      data = tg.initData || "";

      // photo_url is only in initDataUnsafe (not HMAC-signed but safe for display)
      const unsafeUser = tg.initDataUnsafe?.user as TelegramUser | undefined;
      if (unsafeUser?.photo_url) {
        setPhotoUrl(unsafeUser.photo_url);
      }
    }

    _initData = data;
    setInitData(data);

    const user = parseTelegramUser(data);
    setTelegramUser(user);
    setIsReady(true);
  }, []);

  const isPremium = telegramUser?.is_premium === true;

  const haptic = (type: "light" | "medium" | "heavy" | "soft" | "rigid" = "light") => {
    try {
      (window as any).Telegram?.WebApp?.HapticFeedback?.impactOccurred(type);
    } catch {}
  };

  if (!isReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "hsl(348 76% 49%)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <TelegramContext.Provider value={{ initData, telegramUser, photoUrl, isPremium, isReady, adultConfirmed, setAdultConfirmed, haptic }}>
      {children}
    </TelegramContext.Provider>
  );
}

export function useTelegram() {
  const context = useContext(TelegramContext);
  if (!context) throw new Error("useTelegram must be used within TelegramProvider");
  return context;
}
