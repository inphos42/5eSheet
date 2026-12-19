import { CharacterSnapshotSchema, type CharacterSnapshot } from "../character/character";

export function serializeCharacter(character: CharacterSnapshot): string {
  return JSON.stringify(CharacterSnapshotSchema.parse(character), null, 2);
}

export function deserializeCharacter(json: string): CharacterSnapshot {
  return CharacterSnapshotSchema.parse(JSON.parse(json));
}
