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

const MINOR_IMAGE_CONTEXT: Record<string, string> = {
  "Ace of Cups": "A hand appears from a cloud offering a cup from which five streams pour. The dove and water lilies make this an offered emotional beginning: it must be received, not possessed.",
  "Two of Cups": "Two figures exchange cups beneath a winged lion and caduceus. Attraction becomes meaningful when each person meets the other with equal presence.",
  "Three of Cups": "Three figures raise their cups in a shared dance, surrounded by fruit. The image pictures friendship, celebration, and the sustaining power of a circle that makes joy communal.",
  "Four of Cups": "A seated figure folds their arms beneath a tree while a hand offers another cup. The scene asks whether withdrawal is rest or whether disappointment has made a new possibility invisible.",
  "Five of Cups": "A cloaked figure looks toward three spilled cups while two remain standing behind. A bridge and distant home are still present: grief is real, but not every resource is lost.",
  "Six of Cups": "A child offers a flower-filled cup to another in a familiar courtyard. Memory and kindness meet here; the past can nourish the present, provided nostalgia does not replace seeing what is here now.",
  "Seven of Cups": "A silhouetted figure faces seven cups suspended in clouds, each holding a different vision. Imagination multiplies choices, but the mist warns that fascination and reality are not always the same.",
  "Eight of Cups": "A traveler leaves eight carefully arranged cups beneath a moon and turns toward rougher ground. The departure is deliberate: something can be valuable and still no longer be enough.",
  "Nine of Cups": "A satisfied host sits before nine cups arranged like a display. The image celebrates pleasure and earned contentment, while asking whether satisfaction is shared or kept as a private collection.",
  "Ten of Cups": "A couple raise their arms beneath a rainbow of ten cups while children dance nearby. Emotional fulfillment is shown as a lived environment—belonging, safety, and joy made visible in ordinary life.",
  "Page of Cups": "A young figure studies a fish emerging from a cup. The unexpected visitor represents imagination and emotional curiosity: a message may arrive in an unusual form, asking for openness rather than cynicism.",
  "Knight of Cups": "A mounted figure advances slowly while holding out a cup; water and fish move through the landscape. This is feeling given direction, though the still pace asks whether an ideal is pursued as carefully as imagined.",
  "Queen of Cups": "A queen sits beside the sea holding an ornate, closed cup. Her attention is deep and inward; the image honours empathy while reminding the reader that some feelings need boundaries before they can be understood.",
  "King of Cups": "A king remains composed on a throne amid moving water, with a ship and a leaping fish nearby. Emotional maturity is not the absence of feeling; it is the ability to remain present while feelings move.",
  "Ace of Wands": "A hand emerging from a cloud offers a living wand with fresh leaves. The gift is an ignition—creative force, desire, or a beginning that needs action if it is to become more than potential.",
  "Two of Wands": "A figure stands on a high wall holding a globe and looking across the landscape. Possibility has become visible, but the next step requires choosing between the known and a wider world.",
  "Three of Wands": "A figure watches ships move across the water from a coastal height. The first decision has been made; now the card concerns patience, expansion, and letting an effort travel beyond its starting point.",
  "Four of Wands": "A garland hangs between four wands as figures celebrate before a welcoming structure. The image marks a threshold worth honouring: a shared milestone, homecoming, or pause in which progress can be enjoyed.",
  "Five of Wands": "Five figures raise their wands in a crowded contest. Their energies overlap without a clear victor; disagreement can be productive when it creates movement rather than humiliation.",
  "Six of Wands": "A rider crowned with a laurel carries a wand through a crowd. Recognition is public, but the procession also carries responsibility: success changes how others see and rely on the person receiving it.",
  "Seven of Wands": "A figure on higher ground defends their position against six raised wands. The advantage is real but requires effort; conviction is tested when support is not automatic.",
  "Eight of Wands": "Eight wands travel through an open sky toward the ground below. With no figure to slow them, the image suggests speed, messages, and events already in motion; timing matters more than force.",
  "Nine of Wands": "A bandaged figure stands guard before a row of wands, alert after earlier struggle. Experience has created resilience and caution; the question is whether protection is still useful or has become exhausting vigilance.",
  "Ten of Wands": "A person carries a heavy bundle of ten wands toward a distant settlement. The work is close to its destination, but success has become weighty; delegation and proportion matter.",
  "Page of Wands": "A young figure studies a sprouting wand in a dry, open landscape. The card is the first spark of exploration: enthusiasm is valuable, but it needs curiosity and practice to find direction.",
  "Knight of Wands": "A rider on a rearing horse charges forward with a wand held high. The image is vivid momentum and appetite for experience; courage becomes reckless when speed outruns awareness.",
  "Queen of Wands": "A queen holds a sunflower and wand, with a black cat at her feet. She combines warmth with self-possession: visibility, creative confidence, and welcome without surrendering independence.",
  "King of Wands": "A king sits among salamander motifs, holding a living wand. His fire is organised into vision and leadership; inspiration becomes useful when it can guide others without consuming them.",
  "Ace of Swords": "A hand from a cloud raises a sword crowned with a wreath. Clarity arrives as a clean distinction, but the crown and falling leaves remind us that truth brings responsibility as well as relief.",
  "Two of Swords": "A blindfolded figure holds two crossed swords beside still water. The pause protects against premature choice, yet the crossed blades also show the cost of keeping every option closed.",
  "Three of Swords": "Three swords pierce a heart beneath rain clouds. The image does not soften grief; it gives pain a visible shape so that it can be acknowledged instead of hidden or explained away.",
  "Four of Swords": "A recumbent figure rests beneath a carved image while three swords hang above and one lies below. This is deliberate recovery: quiet and distance can restore judgment before the next action.",
  "Five of Swords": "One figure gathers swords while others turn away across a troubled shore. A victory can be technically won and still leave isolation behind; the card asks what the conflict has cost.",
  "Six of Swords": "A ferryman carries passengers and six swords across water toward a distant shore. The passage is not a dramatic triumph but a necessary transition from turbulence toward a more workable place.",
  "Seven of Swords": "A figure slips away carrying five swords while two remain behind. Strategy and discretion may be necessary, but the incomplete bundle asks what is being avoided and what the plan leaves exposed.",
  "Eight of Swords": "A bound, blindfolded figure stands among eight swords on wet ground. The enclosure feels complete, yet gaps remain; fear and limited information can make a difficult situation appear more absolute than it is.",
  "Nine of Swords": "A figure sits upright in bed with their face in their hands beneath nine swords. The card gives form to private worry and sleepless thought; naming the fear is a first step toward testing it.",
  "Ten of Swords": "A figure lies beneath ten swords as darkness gives way to a thin line of dawn. The image is severe, but the horizon matters: an ending can be painful without ending every possibility.",
  "Page of Swords": "A young figure holds a sword upright while wind moves through the clouds and trees. Alertness and questions are strengths here, provided curiosity does not become suspicion or argument for its own sake.",
  "Knight of Swords": "An armoured rider drives forward with sword raised as the horse surges through the wind. The card shows conviction at speed; it asks whether the target is clear enough to justify the charge.",
  "Queen of Swords": "A queen sits upright with sword raised and one hand extended. Her open sky and direct gaze suggest clear boundaries, honest language, and compassion that does not depend on self-deception.",
  "King of Swords": "A king faces forward with an upright sword, surrounded by a clear sky and carved butterflies. Authority is exercised through reason, consistency, and the willingness to make a difficult decision fairly.",
  "Ace of Pentacles": "A hand offers a golden pentacle above a garden path and flowering gate. The opportunity is tangible—a resource, skill, or beginning that can take root when cared for in the material world.",
  "Two of Pentacles": "A figure balances two coins within an infinity-shaped ribbon as ships rise and fall behind. The card pictures adaptation rather than perfect control: priorities keep moving, and rhythm matters.",
  "Three of Pentacles": "A craftsperson works in a stone building while two others consult a plan. Skill grows through collaboration, standards, and respect for different kinds of expertise.",
  "Four of Pentacles": "A seated figure holds one coin close, balances another on the head, and stands on two more. Security is being protected, but the tight grip may prevent resources and relationships from circulating.",
  "Five of Pentacles": "Two figures pass a lit stained-glass window through snow. Help and shelter are nearby but not yet reached; hardship can narrow attention, so asking for support becomes part of the journey.",
  "Six of Pentacles": "A well-dressed figure weighs coins into the hands of two people. Giving and receiving are visible, but the scales ask whether generosity is fair, sustainable, and free of hidden leverage.",
  "Seven of Pentacles": "A gardener leans on a tool and studies a vine bearing seven pentacles. The work has produced something, though not everything is ready; patience includes deciding what deserves further care.",
  "Eight of Pentacles": "An apprentice engraves pentacles one by one, with finished work arranged nearby. Repetition is not stagnation here; it is how attention becomes craft and craft becomes dependable.",
  "Nine of Pentacles": "A figure stands in a cultivated garden with a falcon resting on one hand. The abundance is personal and earned: independence includes the discipline required to maintain what has been built.",
  "Ten of Pentacles": "An older figure, family members, dogs, and an archway share a richly patterned courtyard. Wealth is shown as inheritance and continuity, but also as responsibilities carried between generations.",
  "Page of Pentacles": "A young figure studies a single pentacle in a green landscape. The card is grounded curiosity: a new skill, course, or material opportunity becomes meaningful through steady attention.",
  "Knight of Pentacles": "A still rider holds a pentacle above a worked field. Unlike the faster knights, this one values reliability and method; progress is slow because it is being made to last.",
  "Queen of Pentacles": "A queen cradles a pentacle in a flourishing garden while a rabbit appears nearby. Care is practical and embodied: comfort, resources, and affection are made real through attentive stewardship.",
  "King of Pentacles": "A king sits among vines, bulls, and a richly built estate, holding a pentacle. Material mastery is at its best when prosperity becomes stability and generosity, not merely possession."
};

export function getCardLongRead(card: TarotCard, reversed = false): { symbolism: string; reflection: string; reading: string } {
  if (card.arcana === "major") {
    return {
      symbolism: MAJOR_CONTEXT[card.name] ?? card.name + " belongs to the Major Arcana, the sequence of twenty-two emblematic images that frames large-scale transitions, choices, and questions of meaning. Read it as a prompt to notice the pattern, not as a fixed prediction.",
      reflection: "Where does " + card.keywords[0] + " appear in the question you brought to the cards—and what would change if you met it with curiosity rather than certainty?",
      reading: reversed
        ? "In a reversed position, the card's central theme may be delayed, resisted, internalised, or expressed out of balance. Consider which possibility fits without treating the reversal as a fixed bad omen."
        : "In an upright position, " + card.meaningUpright.toLowerCase() + " The card invites you to work with this theme consciously rather than waiting for an outcome to arrive by itself.",
    };
  }
  const suit = card.suit ?? "cups";
  const number = card.number ?? 1;
  const suitContext = SUIT_CONTEXT[suit];
  return {
    symbolism: (MINOR_IMAGE_CONTEXT[card.name] ?? card.name + " belongs to the " + suit + " suit. " + suitContext) + " " + NUMBER_CONTEXT[number] + " " + suitContext,
    reflection: "In which practical, emotional, or relational detail could " + card.keywords[0] + " become visible this week? Name one choice that remains yours, even if the card's image feels powerful.",
    reading: reversed
      ? "Read in reverse, " + card.meaningReversed.toLowerCase() + " The suit and number still matter: ask whether this energy is blocked, overextended, withheld, or being reconsidered. A reversal is a change in emphasis, not a verdict."
      : "Read upright, " + card.meaningUpright.toLowerCase() + " The " + suit + " suit brings this question into the realm of " + (suit === "cups" ? "feeling and connection" : suit === "wands" ? "desire and purposeful action" : suit === "swords" ? "thought and communication" : "resources and everyday life") + ".",
  };
}
export const TAROT_SOURCE = "Reading tradition and historical symbolism are grounded in A. E. Waite, The Pictorial Key to the Tarot (1910), with artwork first illustrated by Pamela Colman Smith for the 1909 Rider–Waite–Smith deck. Interpretations here are reflective prompts, not predictions or a substitute for professional advice.";
