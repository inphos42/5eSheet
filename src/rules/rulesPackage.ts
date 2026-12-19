import { z } from "zod";

export const RulesPackageSchema = z.object({
  schemaVersion: z.literal(1),
  edition: z.literal("2024"),
  source: z.string().min(1),
  records: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    type: z.enum(["ancestry", "background", "class", "subclass", "spell", "item", "feat", "rule"]),
    text: z.string()
  }))
});

export type RulesPackage = z.infer<typeof RulesPackageSchema>;
export type RulesRecord = RulesPackage["records"][number];

export function deserializeRulesPackage(json: string): RulesPackage {
  return RulesPackageSchema.parse(JSON.parse(json));
}

export function searchRules(rules: RulesPackage, query: string): RulesRecord[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return rules.records;
  return rules.records.filter((record) =>
    record.name.toLowerCase().includes(normalized)
    || record.text.toLowerCase().includes(normalized)
    || record.type.toLowerCase().includes(normalized)
  );
}
