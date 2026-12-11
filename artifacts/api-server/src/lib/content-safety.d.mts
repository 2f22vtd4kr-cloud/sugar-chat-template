export type ContentSafetyMatch = {
  code: "UNDERAGE_SELF_DISCLOSURE" | "RESTRICTED_MINOR_SEXUAL_CONTENT";
  category: "self_age" | "high_confidence" | "context_match";
};

export declare function inspectCompanionMessage(input: string): ContentSafetyMatch | null;
