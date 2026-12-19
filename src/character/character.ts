import { z } from "zod";

export const CharacterSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1),
  rulesEdition: z.literal("2024"),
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
    schemaVersion: 1,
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
