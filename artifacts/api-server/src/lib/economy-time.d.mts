export declare const ECONOMY_TIMEZONE: "Europe/Kyiv";
export declare function kyivDateKey(date?: Date): string;
export declare function nextKyivResetAt(now?: Date): Date;
export declare function previousDateKey(dateKey: string): string;
export declare function refundableDailyCredits(currentDailyDate: string | null, chargedDailyDate: string | null, dailyCreditsSpent: number, currentDailyCredits?: number): number;
