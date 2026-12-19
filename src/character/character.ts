import { z } from "zod";

export const CharacterSnapshotSchema = z.object({
  schemaVersion: z.union([z.literal(1), z.literal(2)]),
  id: z.string().min(1),
  name: z.string().min(1),
  rulesEdition: z.literal("2024"),
  sourceProvenance: z.object({
    format: z.string().min(1),
    sourceName: z.string().min(1),
    exportVersion: z.string().min(1),
    sourceRecordId: z.string().optional(),
    importedAt: z.string().min(1)
  }).optional(),
  level: z.number().int().min(1).max(20),
  armorClass: z.number().int().min(0),
  abilityScores: z.object({
    strength: z.number().int().min(1).max(30),
    dexterity: z.number().int().min(1).max(30),
    constitution: z.number().int().min(1).max(30),
    intelligence: z.number().int().min(1).max(30),
    wisdom: z.number().int().min(1).max(30),
    charisma: z.number().int().min(1).max(30)
  }),
  savingThrowProficiencies: z.array(z.enum([
    "strength",
    "dexterity",
    "constitution",
    "intelligence",
    "wisdom",
    "charisma"
  ])),
  classLevels: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    level: z.number().int().min(1).max(20),
    subclass: z.string().optional()
  })).default([]),
  skillProficiencies: z.array(z.string()).default([]),
  hitDice: z.record(z.string(), z.number().int().min(0)).default({}),
  spellSlots: z.array(z.object({
    level: z.number().int().min(1).max(9),
    current: z.number().int().min(0),
    maximum: z.number().int().min(0)
  })).default([]),
  resources: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    current: z.number().int().min(0),
    maximum: z.number().int().min(0),
    reset: z.enum(["short", "long"])
  })).default([]),
  inventory: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    quantity: z.number().int().min(0),
    weight: z.number().min(0),
    attuned: z.boolean()
  })).default([]),
  preparedSpells: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    prepared: z.boolean(),
    concentration: z.boolean()
  })).default([]),
  concentrationSpell: z.string().default(""),
  deathSaves: z.object({
    successes: z.number().int().min(0).max(3),
    failures: z.number().int().min(0).max(3)
  }).default({ successes: 0, failures: 0 }),
  effects: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    rounds: z.number().int().min(0)
  })).default([]),
  sessionLog: z.array(z.object({
    id: z.string().min(1),
    text: z.string().min(1),
    timestamp: z.string().min(1)
  })).default([]),
  attacks: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    bonus: z.number().int(),
    damage: z.string().min(1)
  })).default([]),
  features: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string()
  })).default([]),
  conditions: z.array(z.string()).default([]),
  notes: z.string().default(""),
  diceHistory: z.array(z.object({
    expression: z.string().min(1),
    result: z.number().int(),
    rolls: z.array(z.number().int()),
    timestamp: z.string().min(1)
  })).default([]),
  hitPoints: z.object({
    current: z.number().int().min(0),
    maximum: z.number().int().min(0),
    temporary: z.number().int().min(0)
  })
});

export type CharacterSnapshot = z.infer<typeof CharacterSnapshotSchema>;

export type AbilityName = keyof CharacterSnapshot["abilityScores"];

export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function getProficiencyBonus(level: number): number {
  return 2 + Math.floor((Math.max(1, level) - 1) / 4);
}

export function getCharacterLevel(character: CharacterSnapshot): number {
  return character.classLevels.length > 0
    ? character.classLevels.reduce((total, classLevel) => total + classLevel.level, 0)
    : character.level;
}

const FULL_CASTER_CLASSES = new Set([
  "bard",
  "cleric",
  "druid",
  "sorcerer",
  "wizard"
]);
const HALF_CASTER_CLASSES = new Set([
  "paladin",
  "ranger"
]);
const THIRD_CASTER_CLASSES = new Set([
  "artificer",
  "fighter",
  "rogue"
]);

export function getCombinedSpellcasterLevel(character: CharacterSnapshot): number {
  return character.classLevels.reduce((total, classLevel) => {
    const name = classLevel.name.toLowerCase();
    if (FULL_CASTER_CLASSES.has(name)) return total + classLevel.level;
    if (HALF_CASTER_CLASSES.has(name)) return total + Math.floor(classLevel.level / 2);
    if (THIRD_CASTER_CLASSES.has(name) && name === "artificer") {
      return total + Math.ceil(classLevel.level / 2);
    }
    if (THIRD_CASTER_CLASSES.has(name) && ["fighter", "rogue"].includes(name)) {
      return total + Math.floor(classLevel.level / 3);
    }
    return total;
  }, 0);
}

export function getMulticlassSpellSlots(character: CharacterSnapshot): number {
  const combinedLevel = getCombinedSpellcasterLevel(character);
  if (combinedLevel < 1) return 0;
  const highestLevels = [
    0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5,
    6, 6, 7, 7, 8, 8, 9, 9, 9, 9
  ];
  return highestLevels[Math.min(combinedLevel, 20)];
}

export function getNextAvailableSpellSlotLevel(
  spellSlots: readonly CharacterSnapshot["spellSlots"][number][]
): number | null {
  const occupiedLevels = new Set(spellSlots.map((slot) => slot.level));
  for (let level = 1; level <= 9; level += 1) {
    if (!occupiedLevels.has(level)) return level;
  }
  return null;
}

export function getHitDice(character: CharacterSnapshot): Record<string, number> {
  const hitDieByClass: Record<string, string> = {
    barbarian: "d12",
    bard: "d8",
    cleric: "d8",
    druid: "d8",
    fighter: "d10",
    monk: "d8",
    paladin: "d10",
    ranger: "d10",
    rogue: "d8",
    sorcerer: "d6",
    warlock: "d8",
    wizard: "d6"
  };
  return character.classLevels.reduce<Record<string, number>>((pool, classLevel) => {
    const die = hitDieByClass[classLevel.name.toLowerCase()] ?? "d8";
    pool[die] = (pool[die] ?? 0) + classLevel.level;
    return pool;
  }, {});
}

export function getEncumbrance(character: CharacterSnapshot): {
  totalWeight: number;
  capacity: number;
} {
  const totalWeight = character.inventory.reduce(
    (total, item) => total + item.weight * item.quantity,
    0
  );
  return {
    totalWeight,
    capacity: character.abilityScores.strength * 15
  };
}

export type RollMode = "normal" | "advantage" | "disadvantage";

export function rollD20(
  mode: RollMode,
  random: () => number = Math.random
): { rolls: number[]; result: number } {
  if (mode === "normal") {
    const result = 1 + Math.floor(random() * 20);
    return { rolls: [result], result };
  }
  const rolls = [
    1 + Math.floor(random() * 20),
    1 + Math.floor(random() * 20)
  ];
  return {
    rolls,
    result: mode === "advantage" ? Math.max(...rolls) : Math.min(...rolls)
  };
}

export type RestType = "short" | "long";

export function takeRest(character: CharacterSnapshot, rest: RestType): CharacterSnapshot {
  return {
    ...character,
    hitPoints: rest === "long"
      ? {
          ...character.hitPoints,
          current: character.hitPoints.maximum,
          temporary: 0
        }
      : character.hitPoints,
    resources: character.resources.map((resource) => {
      if (resource.reset === rest || rest === "long") {
        return { ...resource, current: resource.maximum };
      }
      return resource;
    })
  };
}

export function createCharacter(name: string): CharacterSnapshot {
  return {
    schemaVersion: 2,
    id: crypto.randomUUID(),
    name,
    rulesEdition: "2024",
    level: 1,
    armorClass: 10,
    abilityScores: {
      strength: 10,
      dexterity: 10,
      constitution: 10,
      intelligence: 10,
      wisdom: 10,
      charisma: 10
    },
    savingThrowProficiencies: [],
    classLevels: [],
    skillProficiencies: [],
    hitDice: {},
    spellSlots: [],
    resources: [],
    inventory: [],
    preparedSpells: [],
    concentrationSpell: "",
    deathSaves: { successes: 0, failures: 0 },
    effects: [],
    sessionLog: [],
    attacks: [],
    features: [],
    conditions: [],
    notes: "",
    diceHistory: [],
    hitPoints: {
      current: 10,
      maximum: 10,
      temporary: 0
    }
  };
}
