// Complete I Ching hexagram data - All 64 hexagrams
// Based on Wilhelm/Baynes translation - the authoritative English version
// Lines are ordered from bottom to top (1-6)

export interface Hexagram {
  number: number;
  name: string;
  chineseName: string;
  lines: boolean[]; // true = yang (solid), false = yin (broken), ordered bottom to top
  meaning: string;
  judgment: string;
  image: string;
  lineTexts: string[]; // Texts for lines 1-6 (bottom to top)
}

export const hexagramsData: Omit<Hexagram, 'lineTexts'>[] = [
  {
    number: 1,
    name: "The Creative",
    chineseName: "乾 Qián",
    lines: [true, true, true, true, true, true],
    meaning: "Pure yang energy, creative force, heaven, strength, persistence",
    judgment: "The Creative works sublime success, furthering through perseverance.",
    image: "The movement of heaven is full of power. Thus the superior man makes himself strong and untiring."
  },
  {
    number: 2,
    name: "The Receptive",
    chineseName: "坤 Kūn",
    lines: [false, false, false, false, false, false],
    meaning: "Pure yin energy, receptive force, earth, devotion, yielding",
    judgment: "The Receptive brings about sublime success, furthering through the perseverance of a mare. If the superior man undertakes something and tries to lead, he goes astray; but if he follows, he finds guidance. It is favorable to find friends in the west and south, to forego friends in the east and north. Quiet perseverance brings good fortune.",
    image: "The earth's condition is receptive devotion. Thus the superior man who has breadth of character carries the outer world."
  },
  {
    number: 3,
    name: "Difficulty at the Beginning",
    chineseName: "屯 Zhūn",
    lines: [true, false, false, false, true, false],
    meaning: "Initial difficulties, chaos before order, birth pains, gathering forces",
    judgment: "Difficulty at the Beginning works supreme success, furthering through perseverance. Nothing should be undertaken. It furthers one to appoint helpers.",
    image: "Clouds and thunder: The image of Difficulty at the Beginning. Thus the superior man brings order out of confusion."
  },
  {
    number: 4,
    name: "Youthful Folly",
    chineseName: "蒙 Méng",
    lines: [false, true, false, false, false, true],
    meaning: "Inexperience, immaturity, seeking knowledge, the student",
    judgment: "Youthful Folly has success. It is not I who seek the young fool; the young fool seeks me. At the first oracle I inform him. If he asks two or three times, it is importunity. If he importunes, I give him no information. Perseverance furthers.",
    image: "A spring wells up at the foot of the mountain: The image of Youth. Thus the superior man fosters his character by thoroughness in all that he does."
  },
  {
    number: 5,
    name: "Waiting",
    chineseName: "需 Xū",
    lines: [true, true, true, false, true, false],
    meaning: "Patience, nourishment, calculated waiting, necessary pause",
    judgment: "Waiting. If you are sincere, you have light and success. Perseverance brings good fortune. It furthers one to cross the great water.",
    image: "Clouds rise up to heaven: The image of Waiting. Thus the superior man eats and drinks, is joyous and of good cheer."
  },
  {
    number: 6,
    name: "Conflict",
    chineseName: "訟 Sòng",
    lines: [false, true, false, true, true, true],
    meaning: "Dispute, argument, strife, inner conviction vs outer resistance",
    judgment: "Conflict. You are sincere and are being obstructed. A cautious halt halfway brings good fortune. Going through to the end brings misfortune. It furthers one to see the great man. It does not further one to cross the great water.",
    image: "Heaven and water go their opposite ways: The image of Conflict. Thus in all his transactions the superior man carefully considers the beginning."
  },
  {
    number: 7,
    name: "The Army",
    chineseName: "師 Shī",
    lines: [false, true, false, false, false, false],
    meaning: "Collective force, discipline, leadership, organized effort",
    judgment: "The Army. The army needs perseverance and a strong man. Good fortune without blame.",
    image: "In the middle of the earth is water: The image of the Army. Thus the superior man increases his masses by generosity toward the people."
  },
  {
    number: 8,
    name: "Holding Together",
    chineseName: "比 Bǐ",
    lines: [false, false, false, false, true, false],
    meaning: "Union, alliance, seeking guidance, complementing",
    judgment: "Holding Together brings good fortune. Inquire of the oracle once again whether you possess sublimity, constancy, and perseverance; then there is no blame. Those who are uncertain gradually join. Whoever comes too late meets with misfortune.",
    image: "On the earth is water: The image of Holding Together. Thus the kings of antiquity bestowed the different states as fiefs and cultivated friendly relations with the feudal lords."
  },
  {
    number: 9,
    name: "The Taming Power of the Small",
    chineseName: "小畜 Xiǎo Chù",
    lines: [true, true, false, true, true, true],
    meaning: "Gentle restraint, small accumulations, influence through gentleness",
    judgment: "The Taming Power of the Small has success. Dense clouds, no rain from our western region.",
    image: "The wind drives across heaven: The image of the Taming Power of the Small. Thus the superior man refines the outward aspect of his nature."
  },
  {
    number: 10,
    name: "Treading",
    chineseName: "履 Lǚ",
    lines: [true, true, true, false, true, true],
    meaning: "Conduct, careful behavior, treading on dangerous ground",
    judgment: "Treading. Treading upon the tail of the tiger. It does not bite the man. Success.",
    image: "Heaven above, the lake below: The image of Treading. Thus the superior man discriminates between high and low, and thereby fortifies the thinking of the people."
  }
];

// All 64 hexagrams will be added - continuing with hexagrams 11-64
// This is a partial implementation showing the pattern
