import { RulesPackageSchema, type RulesPackage, type RulesRecord } from "../rules/rulesPackage";

export type ExternalRulesPreview = {
  rules: RulesPackage;
  warnings: string[];
};

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as JsonRecord
    : null;
}

function sourceId(source: string, type: string, name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${source}-${type}-${slug || "unnamed"}`;
}

function previewCc55eJson(source: string): ExternalRulesPreview {
  const envelope = asRecord(JSON.parse(source));
  if (!envelope) throw new Error("External rules payload must be a JSON object");

  const sourceName = String(envelope.source ?? "").toLowerCase();
  if (!["cc5.5e", "cc55e", "character creator 5.5e"].includes(sourceName)) {
    throw new Error("Unsupported external rules format");
  }
  if (String(envelope.edition ?? "").toLowerCase() !== "2024") {
    throw new Error("Only 2024 external rules packages are supported");
  }
  if (!Array.isArray(envelope.records)) {
    throw new Error("CC5.5e rules package has no records array");
  }

  const records: RulesRecord[] = [];
  const warnings: string[] = [];
  const supportedTypes = new Set([
    "ancestry",
    "background",
    "class",
    "subclass",
    "spell",
    "item",
    "feat",
    "rule"
  ]);

  for (const [index, entry] of envelope.records.entries()) {
    const record = asRecord(entry);
    if (!record) {
      warnings.push(`Record ${index + 1} is not a JSON object`);
      continue;
    }
    const name = typeof record.name === "string" ? record.name.trim() : "";
    const type = typeof record.type === "string" ? record.type : "";
    if (!name || !supportedTypes.has(type)) {
      warnings.push(`Record ${index + 1} has missing name or unsupported type`);
      continue;
    }
    records.push({
      id: typeof record.id === "string" ? record.id : sourceId("cc55e", type, name),
      name,
      type: type as RulesRecord["type"],
      text: typeof record.text === "string" ? record.text : ""
    });
  }

  const rules = RulesPackageSchema.parse({
    schemaVersion: 1,
    edition: "2024",
    source: `CC5.5e export ${String(envelope.exportVersion ?? "unknown")}`,
    records
  });
  return { rules, warnings };
}

function previewFightClubXml(source: string): ExternalRulesPreview {
  const parser = new DOMParser();
  const document = parser.parseFromString(source, "application/xml");
  const parserError = document.querySelector("parsererror");
  if (parserError) throw new Error("Fight Club 5e XML is malformed");

  const root = document.documentElement;
  if (!root || root.tagName.toLowerCase() !== "compendium") {
    throw new Error("Unsupported external compendium format");
  }

  const tagTypes: Record<string, RulesRecord["type"]> = {
    race: "ancestry",
    ancestry: "ancestry",
    background: "background",
    class: "class",
    subclass: "subclass",
    spell: "spell",
    item: "item",
    feat: "feat"
  };
  const records: RulesRecord[] = [];
  const warnings: string[] = [];

  for (const element of Array.from(root.children)) {
    const tag = element.tagName.toLowerCase();
    const type = tagTypes[tag];
    if (!type) {
      if (tag !== "monster") warnings.push(`Unsupported record type: ${tag}`);
      continue;
    }
    const name = element.querySelector("name")?.textContent?.trim() ?? "";
    if (!name) {
      warnings.push(`A ${tag} record has no name`);
      continue;
    }
    const textParts = Array.from(element.querySelectorAll("text"))
      .map((text) => text.textContent?.trim())
      .filter((text): text is string => Boolean(text));
    records.push({
      id: sourceId("fight-club", type, name),
      name,
      type,
      text: textParts.join("\n")
    });
  }

  if (records.length === 0) {
    warnings.push("No supported record types were found");
  }
  const rules = RulesPackageSchema.parse({
    schemaVersion: 1,
    edition: "2024",
    source: `Fight Club 5e compendium ${root.getAttribute("version") ?? "unknown"}`,
    records
  });
  return { rules, warnings };
}

export function previewExternalRules(source: string): ExternalRulesPreview {
  const trimmed = source.trim();
  if (trimmed.startsWith("<")) return previewFightClubXml(trimmed);

  try {
    const envelope = asRecord(JSON.parse(trimmed));
    if (envelope && typeof envelope.source === "string") {
      return previewCc55eJson(trimmed);
    }
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error("External rules JSON is malformed");
    throw error;
  }
  throw new Error("Unsupported external rules format");
}
