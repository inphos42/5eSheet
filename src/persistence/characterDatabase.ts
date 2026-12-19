import Dexie, { type EntityTable } from "dexie";
import type { CharacterSnapshot } from "../character/character";
import type { RulesPackage } from "../rules/rulesPackage";

export class CharacterDatabase extends Dexie {
  characters!: EntityTable<CharacterSnapshot, "id">;
  rules!: EntityTable<RulesPackage, "edition">;

  constructor() {
    super("5eSheet");
    this.version(1).stores({
      characters: "id, name"
    });
    this.version(2).stores({
      characters: "id, name",
      rules: "edition"
    });
    this.characters = this.table("characters");
    this.rules = this.table("rules");
  }
}

export const characterDatabase = new CharacterDatabase();
