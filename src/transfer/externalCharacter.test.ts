import { describe, expect, it } from "vitest";
import { detectExternalCharacter, previewExternalCharacter } from "./externalCharacter";

describe("CC5.5e character import", () => {
  it("detects and previews a supported JSON envelope", () => {
    const json = JSON.stringify({
      source: "cc5.5e",
      exportVersion: "1",
      edition: "2024",
      character: {
        name: "Aria",
        level: 5,
        armorClass: 16,
        abilityScores: {
          strength: 10,
          dexterity: 16,
          constitution: 14,
          intelligence: 12,
          wisdom: 13,
          charisma: 8
        },
        classLevels: [
          { name: "Fighter", level: 3 },
          { name: "Wizard", level: 2 }
        ],
        hitPoints: { current: 38, maximum: 38, temporary: 0 },
        unknownField: "manual review"
      }
    });

    expect(detectExternalCharacter(json)).toBe("cc5.5e");
    const preview = previewExternalCharacter(json);
    expect(preview.character.name).toBe("Aria");
    expect(preview.character.classLevels).toHaveLength(2);
    expect(preview.warnings).toContain("Unsupported source fields: unknownField");
  });

  it("rejects mixed-edition character data", () => {
    const json = JSON.stringify({
      source: "cc5.5e",
      exportVersion: "1",
      edition: "2014",
      character: { name: "Legacy" }
    });

    expect(() => previewExternalCharacter(json)).toThrow(/2024/i);
  });
});
