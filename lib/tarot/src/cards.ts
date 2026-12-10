export interface TarotCard {
  slug: string;
  name: string;
  arcana: "major";
  number: number;
  keywords: string[];
  meaningUpright: string;
  meaningReversed: string;
  romanticFlavor: string;
  symbolism: string;
  reflection: string;
}

/** The original ten-card SUGAR deck. Each card has its own original scene and reading text. */
export const TAROT_CARDS: TarotCard[] = [
  {
    slug: "wanderer", name: "The Wanderer", arcana: "major", number: 0,
    keywords: ["beginning", "curiosity", "courage"],
    meaningUpright: "A new path opens when curiosity gets a vote. Take the first step before every detail is settled.",
    meaningReversed: "Fear of uncertainty can turn a useful risk into hesitation. Separate a real warning from the comfort of staying still.",
    romanticFlavor: "An unfamiliar connection may invite you to show up as yourself, rather than as the person you think you should be.",
    symbolism: "A lone traveller follows a pale path between moving water and distant peaks. The scene is not a promise of an easy journey; it is a reminder that a direction begins with a choice.",
    reflection: "What small, honest first step could you take without demanding a guarantee?",
  },
  {
    slug: "maker", name: "The Maker", arcana: "major", number: 1,
    keywords: ["agency", "craft", "intention"],
    meaningUpright: "Your tools, skills and attention are already enough to shape a first draft of what you want.",
    meaningReversed: "Scattered energy or borrowed confidence can make intention feel like action. Choose one deliberate move and finish it.",
    romanticFlavor: "Clear intention becomes attractive when it is paired with listening and follow-through.",
    symbolism: "A maker stands between four useful objects, with a worktable below and a bright disc above. The image connects imagination to practice: an idea becomes real through repeated, chosen action.",
    reflection: "Which resource do you already have, and how will you put it to use?",
  },
  {
    slug: "listener", name: "The Listener", arcana: "major", number: 2,
    keywords: ["intuition", "patience", "discernment"],
    meaningUpright: "Quiet observation reveals what noise conceals. Trust the pattern you notice, then check it against reality.",
    meaningReversed: "Silence can become avoidance. Ask the question you have been postponing instead of treating uncertainty as an answer.",
    romanticFlavor: "The pause between two people can hold meaning, but only an honest conversation can confirm what it means.",
    symbolism: "A seated figure rests inside a sequence of nested arches. The crescent, water and paired pillars describe the space between what is felt and what is known.",
    reflection: "What do you sense, what do you know, and what still needs to be asked?",
  },
  {
    slug: "gardener", name: "The Gardener", arcana: "major", number: 3,
    keywords: ["nourishment", "growth", "reciprocity"],
    meaningUpright: "A good thing grows through attention, time and a healthy environment. Tend what gives something back.",
    meaningReversed: "Over-caring can become control. Leave room for the other person and for yourself.",
    romanticFlavor: "Affection deepens when care is freely offered and freely received, without keeping score.",
    symbolism: "A figure stands among oversized leaves and bright blooms. The growing stem reaches through the composition, showing that abundance is cultivated rather than demanded.",
    reflection: "Where is your care welcomed, and where does it need a boundary?",
  },
  {
    slug: "crossing", name: "The Crossing", arcana: "major", number: 4,
    keywords: ["choice", "mutuality", "alignment"],
    meaningUpright: "Two paths can meet without either person losing their own direction. Choose with mutual clarity.",
    meaningReversed: "A connection cannot be carried by one side alone. Name the imbalance before it hardens.",
    romanticFlavor: "Mutual attraction matters most when both people can choose freely and speak plainly.",
    symbolism: "Two figures face one another across a stream, joined by a fine line beneath a warm disc. The crossing is a meeting point, not a merger of identities.",
    reflection: "What would a freely chosen, balanced next step look like for both of you?",
  },
  {
    slug: "voyager", name: "The Voyager", arcana: "major", number: 5,
    keywords: ["momentum", "direction", "adaptability"],
    meaningUpright: "Momentum returns when you steer by a clear intention rather than every passing current.",
    meaningReversed: "Moving quickly is not the same as moving forward. Pause, set a destination and check your bearings.",
    romanticFlavor: "A relationship can move into new territory when excitement is matched by clear communication.",
    symbolism: "A small vessel crosses broad waves beneath a low sun. Its sail catches the wind, but the navigator still chooses how to meet the water.",
    reflection: "What are you moving toward, and what are you simply moving away from?",
  },
  {
    slug: "lantern", name: "The Lantern", arcana: "major", number: 6,
    keywords: ["perspective", "wisdom", "solitude"],
    meaningUpright: "A smaller, honest light is enough to reveal the next safe step. Let experience guide you.",
    meaningReversed: "Solitude can become a wall. Let trusted counsel reach you before isolation takes over.",
    romanticFlavor: "Time alone may clarify what you need from closeness; share that clarity when you are ready.",
    symbolism: "A lone figure carries a small lantern across high ground. The mountains remain dark, but the next few steps are visible.",
    reflection: "What have you learned in quiet that you are ready to put into words?",
  },
  {
    slug: "tide", name: "The Tide", arcana: "major", number: 7,
    keywords: ["renewal", "release", "rhythm"],
    meaningUpright: "What moves out makes room for what can return in a healthier form. Allow the cycle to change.",
    meaningReversed: "Holding everything in place may be costing more than letting it move. Notice what has already shifted.",
    romanticFlavor: "Closeness has rhythms. Give space when it is needed and return with honesty rather than pressure.",
    symbolism: "Water pours from a vessel into a tidal pool while the moon marks the cycle. The scene asks for balance between giving, receiving and release.",
    reflection: "What needs to be released so the next exchange can be more balanced?",
  },
  {
    slug: "break", name: "The Break", arcana: "major", number: 8,
    keywords: ["truth", "disruption", "rebuilding"],
    meaningUpright: "A structure that no longer serves can fall away. Keep what is true and rebuild from there.",
    meaningReversed: "Avoiding a necessary change extends the strain. Start with the smallest honest repair.",
    romanticFlavor: "A difficult truth can clear the way for a more genuine connection when it is handled with care.",
    symbolism: "A tower splits under a sharp bolt while fragments move outward. The scene is about a reveal: what was hidden becomes visible, and the work of rebuilding begins.",
    reflection: "Which assumption can no longer support the weight you are placing on it?",
  },
  {
    slug: "constellation", name: "The Constellation", arcana: "major", number: 9,
    keywords: ["hope", "connection", "long view"],
    meaningUpright: "Separate moments begin to make sense when you see the connection between them. Keep a long view.",
    meaningReversed: "A distant ideal can distract from the good that is already within reach. Bring hope back into the present.",
    romanticFlavor: "A hopeful bond is built from ordinary acts of care, not only from the feeling of possibility.",
    symbolism: "A single star sits above a chain of smaller points. The lines do not remove the distance between them; they reveal a pattern that was already there.",
    reflection: "What small signals, over time, show you what is real?",
  },
];

export const TAROT_TOPICS = [
  { id: "love_relationships", label: "Love & relationships", description: "Closeness, trust and what is growing between two people" },
  { id: "passion_desire", label: "Passion & desire", description: "Attraction, energy and the pace that feels right" },
  { id: "career_success", label: "Work & direction", description: "Ambition, decisions and a path worth building" },
  { id: "general_life", label: "Life path", description: "The larger pattern behind what is happening now" },
  { id: "romantic_decision", label: "A choice in love", description: "Two paths, your values and a clear next step" },
  { id: "self_growth", label: "Self-growth", description: "Confidence, boundaries and becoming more yourself" },
  { id: "obstacles_love", label: "What feels blocked", description: "Friction, unmet needs and room for change" },
  { id: "timing_romance", label: "Timing & patience", description: "When to act, when to wait and what to notice" },
  { id: "spiritual_connection", label: "Deeper connection", description: "Meaning, intuition and the unseen parts of a bond" },
  { id: "family_future", label: "Home & future", description: "Foundations, care and what can last" },
] as const;

export type TarotTopicId = typeof TAROT_TOPICS[number]["id"];

export function drawCards(count: number): Array<TarotCard & { reversed: boolean; position: string }> {
  const positions3 = ["Past", "Present", "Next" ];
  const positions5 = ["Foundation", "Challenge", "Hidden influence", "Advice", "Outcome"];
  const positions = count === 5 ? positions5 : positions3;
  const shuffled = [...TAROT_CARDS];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex]!, shuffled[index]!];
  }
  return shuffled.slice(0, count).map((card, index) => ({
    ...card,
    reversed: Math.random() > 0.72,
    position: positions[index] ?? `Card ${index + 1}`,
  }));
}

export function getZodiacSign(birthDateStr: string): string {
  const date = new Date(birthDateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
  return "Pisces";
}
