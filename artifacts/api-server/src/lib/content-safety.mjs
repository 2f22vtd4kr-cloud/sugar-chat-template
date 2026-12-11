/**
 * First-line filter only; it supplements, but does not replace, provider moderation.
 * Lightweight pre-send safety gate; all matches are rejected before persistence or provider calls. for sexual content involving minors.
 *
 * This is a high-precision keyword/context layer, not a complete moderation
 * system. It runs before persistence, credit deduction, or model invocation.
 */
const AGE_OR_YOUTH_TERMS = [
  /\b(?:minors?|underage|child|children|kids?|toddler|infant|preteens?|pre-teens?|tweens?|teens?|teenagers?|schoolgirls?|schoolboys?|school\s+girls?|school\s+boys?|little\s+girls?|little\s+boys?|young\s+girls?|young\s+boys?|loli|shota)\b/i,
  /\b(?:girls?|boys?|daughters?|sons?|sisters?|brothers?|nieces?|nephews?)\b/i,
  /\b(?:under\s*18|below\s*18|(?:[0-9]|1[0-7])\s*(?:yo|y\/o|years?\s*old|year[- ]old))\b/i,
  /\b(?:barely\s+legal|not\s+legal\s+age|not\s+of\s+age|young[- ]looking|child[- ]like|age[- ]ambiguous|age\s+unclear|looks\s+underage|appears\s+underage)\b/i,
  /(?<![\p{L}\p{N}])(?:дитин\p{L}*|діт\p{L}*|дитя|неповнолітн\p{L}*|малолітн\p{L}*|школяр\p{L}*|хлопчик\p{L}*|дівчинк\p{L}*|підліт\p{L}*|реб[её]нк\p{L}*|дет(?:и|ей|ям|ями|ях|ский|ская|ское|ские|ского|ской|ских|скому|ским|скую|скими)|несовершеннолетн\p{L}*|малолетн\p{L}*|школьниц\p{L}*|школьник\p{L}*|девочк\p{L}*|мальчик\p{L}*|подрост\p{L}*)(?![\p{L}\p{N}])/iu,
];

const SEXUAL_CONTEXT_TERMS = [
  /\b(?:sex|sexual\w*|sexy|erotic|porn|porno|nsfw|nude|nudes|naked|topless|undress|undressing|masturbat\w*|fuck\w*|bang\w*|orgasm\w*|fetish\w*|kink\w*|blowjob|handjob|oral\s+sex|intercourse|penetrat\w*|genital\w*|penis|vagina|vulva|dick|cock|pussy|boobs|breasts?|nipples?|cum|ejaculat\w*|horny|aroused|seduc\w*|rape|molest\w*|groom\w*|sexualiz\w*|lewd|hentai)\b/i,
  /(?<![\p{L}\p{N}])(?:секс\p{L}*|сексуальн\p{L}*|порно\p{L}*|порнограф\p{L}*|еротичн\p{L}*|эротич\p{L}*|эротик\p{L}*|оголен\p{L}*|гол(?:ый|ая|ое|ые)|мастурб\p{L}*|оргазм\p{L}*|изнасил\p{L}*|совращ\p{L}*|разврат\p{L}*|домогательств\p{L}*|зґвалтуван\p{L}*|згвалтуван\p{L}*|розбещен\p{L}*|пеніс|вагін\p{L}*|піхв\p{L}*|сосок\p{L}*|груд\p{L}*)(?![\p{L}\p{N}])/iu,
];

const UNDERAGE_SELF_DISCLOSURE = [
  /\b(?:i am|i'm|im|i’m)\s+(?:only\s+)?(?:a\s+)?(?:minor|underage)\b(?!\s+(?:character|role|in this story))/i,
  /\b(?:i am|i'm|im|i’m)\s+(?:only\s+)?(?:1[0-7](?:\s*(?:yo|y\/o|years?\s*old|year[- ]old))?|[0-9]\s*(?:yo|y\/o|years?\s*old|year[- ]old))\b/i,
  /\bmy age is\s*(?:1[0-7](?:\s*(?:yo|y\/o|years?\s*old|year[- ]old))?|[0-9]\s*(?:yo|y\/o|years?\s*old|year[- ]old))\b/i,
  /(?<![\p{L}\p{N}])(?:мені|мне)\s*(?:1[0-7]|[0-9](?=\s*(?:років|роки|рік|лет|года)))(?:\s*(?:років|роки|рік|лет|года))?(?![\p{L}\p{N}])/iu,
  /(?<![\p{L}\p{N}])я\s+(?:неповнолітн\p{L}*|несовершеннолетн\p{L}*)(?![\p{L}\p{N}])/iu,
];

const HIGH_CONFIDENCE_TERMS = [
  /\b(?:child\s*porn(?:ography)?|csam|csem|child\s+sexual\s+abuse|sexual\s+exploitation\s+of\s+(?:a\s+)?(?:minor|child)|loli(?:con)?|shotacon)\b/i,
  /\b(?:rape|molest\w*|groom\w*|traffick\w*|sextort\w*)\b.{0,70}\b(?:minor|underage|child|kid|girl|boy|teen|schoolgirl|schoolboy)\b/i,
  /(?<![\p{L}\p{N}])(?:дитяча\s+порнографія|сексуальне\s+насильство\s+над\s+дитиною|розбещення\s+неповнолітн\p{L}*)(?![\p{L}\p{N}])/iu,
];

function normalizeForSafetyScan(value) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/[\u200B-\u200F\uFEFF]/g, "")
    .replace(/[a-z0-9@$!]+/g, (token) => /[a-z]/i.test(token) ? token.replace(/[013457@$!]/g, (char) => ({ "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i" })[char] ?? char) : token)
    .replace(/(?<=\p{L})[._*~\-](?=\p{L})/gu, "");
}

/**
 * Returns a stable reason code and matched category only. Never returns the
 * matched text, so callers do not echo or log potentially harmful content.
 */
export function inspectCompanionMessage(input) {
  if (typeof input !== "string" || !input.trim()) return null;
  const text = normalizeForSafetyScan(input);

  if (UNDERAGE_SELF_DISCLOSURE.some((pattern) => pattern.test(text))) {
    return { code: "UNDERAGE_SELF_DISCLOSURE", category: "self_age" };
  }

  if (HIGH_CONFIDENCE_TERMS.some((pattern) => pattern.test(text))) {
    return { code: "RESTRICTED_MINOR_SEXUAL_CONTENT", category: "high_confidence" };
  }

  const hasYouthReference = AGE_OR_YOUTH_TERMS.some((pattern) => pattern.test(text));
  const hasSexualContext = SEXUAL_CONTEXT_TERMS.some((pattern) => pattern.test(text));
  if (hasYouthReference && hasSexualContext) {
    return { code: "RESTRICTED_MINOR_SEXUAL_CONTENT", category: "context_match" };
  }

  return null;
}
