import { describe, expect, it } from "vitest";
import { createCharacter } from "../character/character";
import { deserializeCharacter, serializeCharacter } from "./characterTransfer";

describe("character transfer", () => {
  it("round-trips a character export", () => {
    const character = createCharacter("Exported hero");

    expect(deserializeCharacter(serializeCharacter(character))).toEqual(character);
  });

  it("rejects malformed JSON", () => {
    expect(() => deserializeCharacter("{")).toThrow();
  });
});
