import type { TarotCard } from "@workspace/tarot";

const SUIT_CONTEXT: Record<NonNullable<TarotCard["suit"]>, string> = {
  cups: "Cups belong to the element of water: in the Rider–Waite–Smith tradition they describe the heart, feeling, imagination, and the capacity to receive. Notice whether the vessel is offered, overflowing, withheld, or spilled.",
  wands: "Wands are associated with fire, creative force, enterprise, and the first impulse to act. The suit asks how desire becomes movement—and whether that movement is sustainable.",
  swords: "Swords belong to air and the life of the mind: language, judgment, conflict, and the clarity that can both liberate and wound. Look for what is named, hidden, divided, or decided.",
  pentacles: "Pentacles (often called coins) correspond to earth: the body, work, resources, time, and the material conditions that make a promise real. Their wisdom is usually practical and cumulative.",
};

const NUMBER_CONTEXT: Record<number, string> = {
  1: "An ace is the seed of its suit: potential offered, not a finished result.",
  2: "Twos introduce relationship and polarity. The card asks what is being balanced, chosen, or held between two forces.",
  3: "Threes turn a beginning into growth, expression, collaboration, or a consequence that is now visible.",
  4: "Fours establish a structure. Security can be a shelter, but a structure can also become a limit.",
  5: "Fives disturb the existing pattern. Friction and loss are meaningful here, but neither is automatically permanent.",
  6: "Sixes describe adjustment after disruption: exchange, movement, repair, or the return of a workable balance.",
  7: "Sevens test discernment. They ask what is worth defending, cultivating, questioning, or choosing among.",
  8: "Eights intensify a process through practice, momentum, restriction, or deliberate departure.",
  9: "Nines bring a suit close to its fullest private expression: fulfillment, resilience, solitude, or a final test.",
  10: "Tens show a cycle at its culmination. Completion can carry abundance and responsibility at once.",
  11: "Pages are students and messengers: the suit appears as curiosity, a first signal, or a skill still taking shape.",
  12: "Knights carry the suit into the world. Their movement can be brave and purposeful, or hurried and uneven.",
  13: "Queens embody inward command of the suit—perception, influence, and a mature way of holding its energy.",
  14: "Kings embody outward stewardship of the suit: decisions, responsibility, and the ability to direct its energy.",
};

const MAJOR_CONTEXT: Record<string, string> = {
  "The Fool": "A traveler pauses at the edge of a journey with a small bundle and a white dog at his heels. Waite's image holds innocence and peril together: openness is a resource, but attention is still required.",
  "The Magician": "One hand points upward and the other toward the earth, while the table gathers the four suit emblems. The image links intention to practice: an idea only becomes craft when attention and tools are brought together.",
  "The High Priestess": "Seated between the pillars marked Boaz and Jachin, the priestess guards a veil embroidered with pomegranates. The card is not simply secrecy; it is the threshold between what is visible and what must be understood through patience.",
  "The Empress": "A crown of stars, wheat, flowing water, and a heart-shaped shield marked with Venus frame the Empress. Her abundance is fertile and embodied: creativity grows when it is given nourishment and room.",
  "The Emperor": "The ruler's stone throne, ram emblems, armor, and barren mountains picture authority made durable. In balance, structure protects; out of balance, protection can become rigidity.",
  "The Hierophant": "The Hierophant presides between pillars while two figures receive instruction. The image points to inherited teachings, shared rites, and belonging—and invites the reader to examine which traditions deserve their consent.",
  "The Lovers": "An angel hovers over two figures before the Tree of Knowledge and the Tree of Life. Beyond romance, the card concerns a choice made with awareness: desire and values need to meet honestly.",
  "The Chariot": "A charioteer stands between opposing sphinxes beneath a starry canopy, with no visible reins. Progress depends on bringing competing impulses into deliberate alignment rather than forcing one to disappear.",
  "Strength": "A calm figure closes a lion's jaws beneath the sign of infinity. Waite emphasizes moral and spiritual courage: gentle self-command can accomplish what brute force cannot.",
  "The Hermit": "A lantern containing a six-pointed star lights the Hermit's isolated path. Withdrawal here is purposeful: quiet can clarify a truth, though wisdom eventually has to return to life.",
  "Wheel of Fortune": "The wheel carries the letters T-A-R-O and figures rising and falling around it. Its motion marks cycles and changing circumstances; the card asks what can be learned when control is not complete.",
  "Justice": "A frontal figure holds a balanced scale and an upright sword. The image joins impartial consideration with the willingness to act on what is found—truth requires both discernment and accountability.",
  "The Hanged Man": "A halo appears around the suspended figure's head, while his crossed legs form a calm, deliberate shape. This pause is chosen rather than merely imposed: perspective can change when the struggle to move stops.",
  "Death": "A skeleton in black armor rides past people of different ranks as a sun rises between two towers. Waite's image signifies transformation and the end of a form—not a literal prediction of death.",
  "Temperance": "An angel pours liquid between two cups, one foot on land and one in water, with a path toward distant mountains. The image is an active art of adjustment: opposing conditions can be blended through patience.",
  "The Devil": "Two figures stand loosely chained below a horned figure, echoing the Lovers in a darker register. The chains invite questions about consent, attachment, and the beliefs that make a limitation feel inescapable.",
  "The Tower": "Lightning strikes a crown-topped tower as figures fall into darkness. The image gives disruption a stark form: a structure built on a false premise may not survive contact with reality.",
  "The Star": "Under a large star, a kneeling figure pours water onto land and into a pool. After the Tower's rupture, the scene restores proportion and replenishment: hope is an act of tending, not a guarantee.",
  "The Moon": "A path winds between two towers while a dog, a wolf, and a creature from the water face the moon. The landscape evokes instinct and uncertainty; impressions are real experiences, but not always reliable evidence.",
  "The Sun": "A child rides beneath a radiant sun beside a banner and a living garden. Waite's scene celebrates clear vitality and uncomplicated joy, the kind that becomes possible when warmth is no longer hidden.",
  "Judgement": "Figures rise from open coffins toward an angel sounding a trumpet. The image is a call to awaken and answer honestly, not a verdict delivered by someone else.",
  "The World": "A dancing figure stands inside a wreath, with the four living creatures of the vision at the corners. The composition suggests a cycle brought into wholeness: completion is a threshold to a larger view.",
};

export function getCardLongRead(card: TarotCard): { symbolism: string; reflection: string } {
  if (card.arcana === "major") {
    return {
      symbolism: MAJOR_CONTEXT[card.name] ?? `${card.name} belongs to the Major Arcana, the sequence of twenty-two emblematic images that frames large-scale transitions, choices, and questions of meaning. Read it as a prompt to notice the pattern, not as a fixed prediction.`,
      reflection: `Where does “${card.keywords[0]}” appear in the question you brought to the cards—and what would change if you met it with curiosity rather than certainty?`,
    };
  }

  const suit = card.suit ?? "cups";
  const number = card.number ?? 1;
  return {
    symbolism: `${NUMBER_CONTEXT[number]} ${SUIT_CONTEXT[suit]}`,
    reflection: `In which practical, emotional, or relational detail could “${card.keywords[0]}” become visible this week? Name one choice that remains yours, even if the card's image feels powerful.`,
  };
}

export const TAROT_SOURCE = "Reading tradition and historical symbolism are grounded in A. E. Waite, The Pictorial Key to the Tarot (1910), with artwork first illustrated by Pamela Colman Smith for the 1909 Rider–Waite–Smith deck. Interpretations here are reflective prompts, not predictions or a substitute for professional advice.";
