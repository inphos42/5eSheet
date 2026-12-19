import { beforeEach, describe, expect, it } from "vitest";
import { createCharacter } from "../character/character";
import { characterDatabase } from "./characterDatabase";

describe("character persistence", () => {
  beforeEach(async () => {
    await characterDatabase.characters.clear();
  });

  it("stores and reloads a character", async () => {
    const character = createCharacter("Persistent hero");

    await characterDatabase.characters.put(character);

    expect(await characterDatabase.characters.get(character.id)).toEqual(character);
  });
});
