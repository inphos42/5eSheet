import { describe, expect, it } from "vitest";
import { deserializeRulesPackage, searchRules } from "./rulesPackage";

describe("local rules package", () => {
  it("imports and searches a 2024 rules package", () => {
    const rules = deserializeRulesPackage(JSON.stringify({
      schemaVersion: 1,
      edition: "2024",
      source: "Local fixture",
      records: [
        { id: "spells.fire-bolt", name: "Fire Bolt", type: "spell", text: "Hurl a mote of fire." }
      ]
    }));

    expect(searchRules(rules, "fire")).toHaveLength(1);
  });

  it("rejects a package with another edition", () => {
    expect(() => deserializeRulesPackage(JSON.stringify({
      schemaVersion: 1,
      edition: "2014",
      source: "Fixture",
      records: []
    }))).toThrow();
  });
});
