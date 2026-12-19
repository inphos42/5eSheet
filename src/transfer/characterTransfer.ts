import { CharacterSnapshotSchema, type CharacterSnapshot } from "../character/character";

export function serializeCharacter(character: CharacterSnapshot): string {
  const normalized = CharacterSnapshotSchema.parse({ ...character, schemaVersion: 2 });
  return JSON.stringify(normalized, null, 2);
}

export function deserializeCharacter(json: string): CharacterSnapshot {
  const parsed = JSON.parse(json);
  return CharacterSnapshotSchema.parse({ ...parsed, schemaVersion: 2 });
}
