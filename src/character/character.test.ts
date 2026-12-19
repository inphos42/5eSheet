import { describe, expect, it } from "vitest";
import {
  CharacterSnapshotSchema,
  createCharacter,
  getAbilityModifier,
  getProficiencyBonus,
  getCharacterLevel,
  getCombinedSpellcasterLevel,
  getHitDice,
  getMulticlassSpellSlots,
  getEncumbrance,
  rollD20,
  takeRest,
  getNextAvailableSpellSlotLevel
} from "./character";

describe("character snapshot", () => {
  it("creates a reloadable 2024 character", () => {
    const character = createCharacter("Aria");

    expect(character.name).toBe("Aria");
    expect(character.rulesEdition).toBe("2024");
    expect(character.hitPoints.current).toBe(character.hitPoints.maximum);
  });

  it("rejects an invalid character export", () => {
    expect(() =>
      CharacterSnapshotSchema.parse({ schemaVersion: 999 })
    ).toThrow();
  });

  it("calculates a 2024 ability modifier", () => {
    expect(getAbilityModifier(15)).toBe(2);
  });

  it("calculates 2024 proficiency bonuses by character level", () => {
    expect(getProficiencyBonus(1)).toBe(2);
    expect(getProficiencyBonus(5)).toBe(3);
    expect(getProficiencyBonus(9)).toBe(4);
    expect(getProficiencyBonus(17)).toBe(6);
  });

  it("takes a long rest and restores configured resources", () => {
    const character = createCharacter("Resting hero");
    character.resources = [
      { id: "ki", name: "Ki", current: 1, maximum: 5, reset: "long" },
      { id: "second-wind", name: "Second Wind", current: 0, maximum: 1, reset: "short" }
    ];

    const rested = takeRest(character, "long");

    expect(rested.resources.find((resource) => resource.id === "ki")?.current).toBe(5);
    expect(rested.resources.find((resource) => resource.id === "second-wind")?.current).toBe(1);
  });

  it("sums multiclass class levels into character level", () => {
    const character = createCharacter("Multiclass hero");
    character.classLevels = [
      { id: "fighter", name: "Fighter", level: 3 },
      { id: "wizard", name: "Wizard", level: 2 }
    ];

    expect(getCharacterLevel(character)).toBe(5);
    expect(getProficiencyBonus(getCharacterLevel(character))).toBe(3);
  });

  it("finds the next available spell slot level without duplicating rows", () => {
    const character = createCharacter("Spellcaster");
    character.spellSlots = [
      { level: 1, current: 0, maximum: 2 },
      { level: 2, current: 0, maximum: 1 },
      { level: 4, current: 0, maximum: 1 }
    ];

    expect(getNextAvailableSpellSlotLevel(character.spellSlots)).toBe(3);
    character.spellSlots = Array.from({ length: 9 }, (_, index) => ({
      level: index + 1,
      current: 0,
      maximum: 1
    }));
    expect(getNextAvailableSpellSlotLevel(character.spellSlots)).toBeNull();
  });

  it("combines full and half casters for 2024 spell slots", () => {
    const character = createCharacter("Spellcaster hero");
    character.classLevels = [
      { id: "wizard", name: "Wizard", level: 3 },
      { id: "paladin", name: "Paladin", level: 2 }
    ];

    expect(getCombinedSpellcasterLevel(character)).toBe(4);
    expect(getMulticlassSpellSlots(character)).toBe(2);
  });

  it("builds separate hit-die pools for multiclass characters", () => {
    const character = createCharacter("Hit-die hero");
    character.classLevels = [
      { id: "fighter", name: "Fighter", level: 3 },
      { id: "wizard", name: "Wizard", level: 2 }
    ];

    expect(getHitDice(character)).toEqual({ d10: 3, d6: 2 });
  });

  it("calculates total carried weight and carrying capacity", () => {
    const character = createCharacter("Loaded hero");
    character.abilityScores.strength = 16;
    character.inventory = [
      { id: "sword", name: "Sword", quantity: 1, weight: 3, attuned: false },
      { id: "rope", name: "Rope", quantity: 2, weight: 5, attuned: false }
    ];

    expect(getEncumbrance(character)).toEqual({ totalWeight: 13, capacity: 240 });
  });

  it("keeps both d20 rolls and chooses the higher roll with advantage", () => {
    const roll = rollD20("advantage", () => 0);
    expect(roll.rolls).toEqual([1, 1]);
    expect(roll.result).toBe(1);

    let call = 0;
    const varied = rollD20("advantage", () => (++call === 1 ? 0 : 0.75));
    expect(varied.rolls).toEqual([1, 16]);
    expect(varied.result).toBe(16);
  });
});
