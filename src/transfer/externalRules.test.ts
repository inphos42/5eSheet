import { describe, expect, it } from "vitest";
import { previewExternalRules } from "./externalRules";

describe("external rules compendium import", () => {
  it("normalizes a Fight Club 5e XML spell", () => {
    const xml = `<?xml version="1.0"?>
      <compendium version="5">
        <spell>
          <name>Fire Bolt</name>
          <text>Hurl a mote of fire.</text>
        </spell>
      </compendium>`;

    const preview = previewExternalRules(xml);

    expect(preview.rules.edition).toBe("2024");
    expect(preview.rules.records[0]).toMatchObject({
      id: "fight-club-spell-fire-bolt",
      name: "Fire Bolt",
      type: "spell",
      text: "Hurl a mote of fire."
    });
    expect(preview.warnings).toEqual([]);
  });

  it("normalizes a CC5.5e rules envelope", () => {
    const json = JSON.stringify({
      source: "cc5.5e",
      exportVersion: "1",
      edition: "2024",
      records: [{
        id: "custom-rule",
        name: "Custom Rule",
        type: "rule",
        text: "A locally exported rule."
      }]
    });

    const preview = previewExternalRules(json);
    expect(preview.rules.records).toHaveLength(1);
  });

  it("rejects unknown XML roots", () => {
    expect(() => previewExternalRules("<character><name>Aria</name></character>"))
      .toThrow(/unsupported/i);
  });
});
