import { createCharacter, CharacterSnapshotSchema, type CharacterSnapshot } from "../character/character";

export type ExternalCharacterPreview = {
  character: CharacterSnapshot;
  warnings: string[];
};

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as JsonRecord
    : null;
}

function asInteger(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) ? value : fallback;
}

function getUnknownFields(record: JsonRecord, supported: string[]): string[] {
  return Object.keys(record).filter((key) => !supported.includes(key)).sort();
}

export function detectExternalCharacter(json: string): "cc5.5e" | null {
  try {
    const envelope = asRecord(JSON.parse(json));
    if (!envelope) return null;
    const source = String(envelope.source ?? "").trim().toLowerCase();
    return source === "cc5.5e" || source === "cc55e" || source === "character creator 5.5e"
      ? "cc5.5e"
      : null;
  } catch {
    return null;
  }
}

export function previewExternalCharacter(json: string): ExternalCharacterPreview {
  const envelope = asRecord(JSON.parse(json));
  if (!envelope) throw new Error("External character payload must be a JSON object");
  if (detectExternalCharacter(json) !== "cc5.5e") {
    throw new Error("Unsupported external character format");
  }
  if (String(envelope.edition ?? "").toLowerCase() !== "2024") {
    throw new Error("Only 2024 CC5.5e character data is supported");
  }

  const sourceCharacter = asRecord(envelope.character);
  if (!sourceCharacter) throw new Error("CC5.5e character data is missing");

  const name = typeof sourceCharacter.name === "string" && sourceCharacter.name.trim()
    ? sourceCharacter.name.trim()
    : "Imported character";
  const character = createCharacter(name);

  const abilityScores = asRecord(sourceCharacter.abilityScores) ?? {};
  character.abilityScores = {
    strength: asInteger(abilityScores.strength, character.abilityScores.strength),
    dexterity: asInteger(abilityScores.dexterity, character.abilityScores.dexterity),
    constitution: asInteger(abilityScores.constitution, character.abilityScores.constitution),
    intelligence: asInteger(abilityScores.intelligence, character.abilityScores.intelligence),
    wisdom: asInteger(abilityScores.wisdom, character.abilityScores.wisdom),
    charisma: asInteger(abilityScores.charisma, character.abilityScores.charisma)
  };

  character.level = asInteger(sourceCharacter.level, character.level);
  character.armorClass = asInteger(sourceCharacter.armorClass, character.armorClass);

  if (Array.isArray(sourceCharacter.classLevels)) {
    character.classLevels = sourceCharacter.classLevels.flatMap((entry, index) => {
      const sourceClass = asRecord(entry);
      if (!sourceClass || typeof sourceClass.name !== "string") return [];
      return [{
        id: `imported-class-${index + 1}`,
        name: sourceClass.name,
        level: asInteger(sourceClass.level, 1),
        subclass: typeof sourceClass.subclass === "string" ? sourceClass.subclass : undefined
      }];
    });
    if (character.classLevels.length > 0) {
      character.level = character.classLevels.reduce(
        (total, classLevel) => total + classLevel.level,
        0
      );
    }
  }

  const hitPoints = asRecord(sourceCharacter.hitPoints);
  if (hitPoints) {
    character.hitPoints = {
      maximum: asInteger(hitPoints.maximum, character.hitPoints.maximum),
      current: asInteger(hitPoints.current, character.hitPoints.maximum),
      temporary: asInteger(hitPoints.temporary, 0)
    };
  }

  if (Array.isArray(sourceCharacter.savingThrowProficiencies)) {
    character.savingThrowProficiencies = sourceCharacter.savingThrowProficiencies
      .filter((ability): ability is keyof CharacterSnapshot["abilityScores"] =>
        typeof ability === "string" &&
        ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"].includes(ability)
      );
  }
  if (Array.isArray(sourceCharacter.skillProficiencies)) {
    character.skillProficiencies = sourceCharacter.skillProficiencies
      .filter((skill): skill is string => typeof skill === "string");
  }

  character.sourceProvenance = {
    format: "cc5.5e",
    sourceName: "Character Creator 5.5e",
    exportVersion: String(envelope.exportVersion ?? "unknown"),
    importedAt: new Date().toISOString()
  };

  const warnings: string[] = [];
  const unknownFields = getUnknownFields(sourceCharacter, [
    "name",
    "level",
    "armorClass",
    "abilityScores",
    "classLevels",
    "hitPoints",
    "savingThrowProficiencies",
    "skillProficiencies",
    "inventory",
    "attacks",
    "preparedSpells",
    "features",
    "resources",
    "notes"
  ]);
  if (unknownFields.length > 0) {
    warnings.push(`Unsupported source fields: ${unknownFields.join(", ")}`);
  }

  const normalized = CharacterSnapshotSchema.parse(character);
  return { character: normalized, warnings };
}
