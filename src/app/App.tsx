import { useEffect, useRef, useState } from "react";
import {
  createCharacter,
  getAbilityModifier,
  getCharacterLevel,
  getEncumbrance,
  getHitDice,
  getMulticlassSpellSlots,
  getNextAvailableSpellSlotLevel,
  getProficiencyBonus,
  rollD20,
  takeRest,
  type AbilityName,
  type CharacterSnapshot,
  type RollMode
} from "../character/character";
import { characterDatabase } from "../persistence/characterDatabase";
import { deserializeCharacter, serializeCharacter } from "../transfer/characterTransfer";
import { deserializeRulesPackage, searchRules, type RulesPackage } from "../rules/rulesPackage";
import {
  detectExternalCharacter,
  previewExternalCharacter,
  type ExternalCharacterPreview
} from "../transfer/externalCharacter";
import {
  previewExternalRules,
  type ExternalRulesPreview
} from "../transfer/externalRules";

const SKILLS = [
  "Acrobatics",
  "Animal Handling",
  "Arcana",
  "Athletics",
  "Deception",
  "History",
  "Insight",
  "Intimidation",
  "Investigation",
  "Medicine",
  "Nature",
  "Perception",
  "Performance",
  "Persuasion",
  "Religion",
  "Sleight of Hand",
  "Stealth",
  "Survival"
] as const;

const CONDITIONS = [
  "Blinded",
  "Charmed",
  "Deafened",
  "Exhaustion",
  "Frightened",
  "Grappled",
  "Incapacitated",
  "Invisible",
  "Paralyzed",
  "Petrified",
  "Poisoned",
  "Prone",
  "Restrained",
  "Stunned",
  "Unconscious"
] as const;

const SKILL_ABILITIES: Record<(typeof SKILLS)[number], AbilityName> = {
  Acrobatics: "dexterity",
  "Animal Handling": "wisdom",
  Arcana: "intelligence",
  Athletics: "strength",
  Deception: "charisma",
  History: "intelligence",
  Insight: "wisdom",
  Intimidation: "charisma",
  Investigation: "intelligence",
  Medicine: "wisdom",
  Nature: "intelligence",
  Perception: "wisdom",
  Performance: "charisma",
  Persuasion: "charisma",
  Religion: "intelligence",
  "Sleight of Hand": "dexterity",
  Stealth: "dexterity",
  Survival: "wisdom"
};

export default function App() {
  const [characters, setCharacters] = useState<CharacterSnapshot[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [rulesPackage, setRulesPackage] = useState<RulesPackage | null>(null);
  const [rulesQuery, setRulesQuery] = useState("");
  const [storageEstimate, setStorageEstimate] = useState<StorageEstimate | null>(null);
  const [rollMode, setRollMode] = useState<RollMode>("normal");
  const [externalPreview, setExternalPreview] = useState<ExternalCharacterPreview | null>(null);
  const [externalRulesPreview, setExternalRulesPreview] = useState<ExternalRulesPreview | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const rulesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void characterDatabase.characters.toArray().then((stored) => {
      setCharacters(stored);
      setSelectedId(stored[0]?.id ?? null);
    });
    void characterDatabase.rules.get("2024").then((stored) => {
      if (stored) setRulesPackage(stored);
    });
    void navigator.storage?.estimate().then(setStorageEstimate);
  }, []);

  const selected = characters.find((character) => character.id === selectedId) ?? null;

  async function create() {
    const character = createCharacter(`Character ${characters.length + 1}`);
    await characterDatabase.characters.put(character);
    setCharacters((current) => [...current, character]);
    setSelectedId(character.id);
  }

  async function duplicateSelected() {
    if (!selected) return;
    const duplicate = {
      ...selected,
      id: crypto.randomUUID(),
      name: `${selected.name} copy`,
      diceHistory: []
    };
    await characterDatabase.characters.put(duplicate);
    setCharacters((current) => [...current, duplicate]);
    setSelectedId(duplicate.id);
  }

  async function updateSelected(update: Partial<CharacterSnapshot>) {
    if (!selected) return;
    const updated = { ...selected, ...update };
    await characterDatabase.characters.put(updated);
    setCharacters((current) =>
      current.map((character) => character.id === updated.id ? updated : character)
    );
  }

  async function updateHitPoints(field: "maximum" | "current" | "temporary", value: string) {
    if (!selected) return;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 0) return;
    await updateSelected({
      hitPoints: { ...selected.hitPoints, [field]: number }
    });
  }

  async function updateLevel(value: string) {
    if (!selected || selected.classLevels.length > 0) return;
    const level = Number(value);
    if (Number.isInteger(level) && level >= 1 && level <= 20) {
      await updateSelected({ level });
    }
  }

  async function updateArmorClass(value: string) {
    const armorClass = Number(value);
    if (Number.isInteger(armorClass) && armorClass >= 0) {
      await updateSelected({ armorClass });
    }
  }

  async function updateAbilityScore(ability: AbilityName, value: string) {
    if (!selected) return;
    const score = Number(value);
    if (!Number.isInteger(score) || score < 1 || score > 30) return;
    await updateSelected({
      abilityScores: { ...selected.abilityScores, [ability]: score }
    });
  }

  async function toggleSavingThrow(ability: AbilityName) {
    if (!selected) return;
    const isProficient = selected.savingThrowProficiencies.includes(ability);
    const savingThrowProficiencies = isProficient
      ? selected.savingThrowProficiencies.filter((item) => item !== ability)
      : [...selected.savingThrowProficiencies, ability];
    await updateSelected({ savingThrowProficiencies });
  }

  async function toggleSkill(skill: string) {
    if (!selected) return;
    const proficient = selected.skillProficiencies.includes(skill);
    await updateSelected({
      skillProficiencies: proficient
        ? selected.skillProficiencies.filter((item) => item !== skill)
        : [...selected.skillProficiencies, skill]
    });
  }

  async function addClassLevel() {
    if (!selected) return;
    await updateSelected({
      classLevels: [
        ...selected.classLevels,
        { id: crypto.randomUUID(), name: "New class", level: 1 }
      ]
    });
  }

  async function toggleCondition(condition: string) {
    if (!selected) return;
    await updateSelected({
      conditions: selected.conditions.includes(condition)
        ? selected.conditions.filter((item) => item !== condition)
        : [...selected.conditions, condition]
    });
  }

  async function rest(restType: "short" | "long") {
    if (!selected) return;
    await updateSelected(takeRest(selected, restType));
  }

  async function spendResource(id: string, amount: number) {
    if (!selected) return;
    await updateSelected({
      resources: selected.resources.map((resource) =>
        resource.id === id
          ? { ...resource, current: Math.max(0, resource.current - amount) }
          : resource
      )
    });
  }

  async function addResource() {
    if (!selected) return;
    await updateSelected({
      resources: [
        ...selected.resources,
        {
          id: crypto.randomUUID(),
          name: "New resource",
          current: 1,
          maximum: 1,
          reset: "long"
        }
      ]
    });
  }

  async function addSpellSlot() {
    if (!selected) return;
    const level = getNextAvailableSpellSlotLevel(selected.spellSlots);
    if (level === null) return;
    await updateSelected({
      spellSlots: [
        ...selected.spellSlots,
        { level, current: 0, maximum: 0 }
      ]
    });
  }

  async function updateSpellSlot(level: number, field: "current" | "maximum", value: string) {
    if (!selected) return;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 0) return;
    await updateSelected({
      spellSlots: selected.spellSlots.map((slot) =>
        slot.level === level ? { ...slot, [field]: number } : slot
      )
    });
  }

  async function addAttack() {
    if (!selected) return;
    await updateSelected({
      attacks: [
        ...selected.attacks,
        { id: crypto.randomUUID(), name: "New attack", bonus: 0, damage: "1d6" }
      ]
    });
  }

  async function addFeature() {
    if (!selected) return;
    await updateSelected({
      features: [
        ...selected.features,
        { id: crypto.randomUUID(), name: "New feature", description: "" }
      ]
    });
  }

  async function addInventoryItem() {
    if (!selected) return;
    await updateSelected({
      inventory: [
        ...selected.inventory,
        { id: crypto.randomUUID(), name: "New item", quantity: 1, weight: 0, attuned: false }
      ]
    });
  }

  async function addPreparedSpell() {
    if (!selected) return;
    await updateSelected({
      preparedSpells: [
        ...selected.preparedSpells,
        { id: crypto.randomUUID(), name: "New spell", prepared: true, concentration: false }
      ]
    });
  }

  async function addEffect() {
    if (!selected) return;
    await updateSelected({
      effects: [
        ...selected.effects,
        { id: crypto.randomUUID(), name: "New effect", rounds: 1 }
      ]
    });
  }

  async function addSessionLog() {
    if (!selected) return;
    await updateSelected({
      sessionLog: [
        {
          id: crypto.randomUUID(),
          text: "Session entry",
          timestamp: new Date().toISOString()
        },
        ...selected.sessionLog
      ].slice(0, 100)
    });
  }

  async function rollDice(expression: string) {
    if (!selected) return;
    if (/^1?d20$/i.test(expression.trim()) && rollMode !== "normal") {
      const d20 = rollD20(rollMode);
      await updateSelected({
        diceHistory: [
          {
            expression: `${expression.trim()} (${rollMode})`,
            result: d20.result,
            rolls: d20.rolls,
            timestamp: new Date().toISOString()
          },
          ...selected.diceHistory
        ].slice(0, 50)
      });
      setError("");
      return;
    }
    const match = expression.trim().match(/^(\d*)d(\d+)([+-]\d+)?$/i);
    if (!match) {
      setError("Use a dice expression such as 1d20+5");
      return;
    }
    const count = Math.max(1, Number(match[1] || "1"));
    const sides = Number(match[2]);
    if (!Number.isInteger(sides) || sides < 2 || count > 100) {
      setError("Dice count or size is unsupported");
      return;
    }
    const modifier = match[3] ? Number(match[3]) : 0;
    const rolls = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));
    const result = rolls.reduce((sum, roll) => sum + roll, 0) + modifier;
    await updateSelected({
      diceHistory: [
        {
          expression,
          result,
          rolls,
          timestamp: new Date().toISOString()
        },
        ...selected.diceHistory
      ].slice(0, 50)
    });
    setError("");
  }

  async function removeSelected() {
    if (!selected) return;
    await characterDatabase.characters.delete(selected.id);
    const remaining = characters.filter((character) => character.id !== selected.id);
    setCharacters(remaining);
    setSelectedId(remaining[0]?.id ?? null);
  }

  function exportSelected() {
    if (!selected) return;
    const url = URL.createObjectURL(new Blob([serializeCharacter(selected)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selected.name || "character"}.5esheet.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(file: File) {
    try {
      const json = await file.text();
      if (detectExternalCharacter(json)) {
        setExternalPreview(previewExternalCharacter(json));
        setError("");
        return;
      }
      const character = deserializeCharacter(json);
      await characterDatabase.characters.put(character);
      setCharacters((current) => [
        ...current.filter((item) => item.id !== character.id),
        character
      ]);
      setSelectedId(character.id);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not import character");
    }
  }

  async function importRules(file: File) {
    try {
      const source = await file.text();
      if (source.trim().startsWith("<") || (() => {
        try {
          const data = JSON.parse(source) as { source?: string };
          return ["cc5.5e", "cc55e", "character creator 5.5e"].includes(
            String(data.source ?? "").toLowerCase()
          );
        } catch {
          return false;
        }
      })()) {
        setExternalRulesPreview(previewExternalRules(source));
        setError("");
        return;
      }
      const rules = deserializeRulesPackage(source);
      await characterDatabase.rules.put(rules);
      setRulesPackage(rules);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not import rules");
    }
  }

  async function confirmExternalImport() {
    if (!externalPreview) return;
    const character = externalPreview.character;
    await characterDatabase.characters.put(character);
    setCharacters((current) => [
      ...current.filter((item) => item.id !== character.id),
      character
    ]);
    setSelectedId(character.id);
    setExternalPreview(null);
  }

  async function confirmExternalRulesImport() {
    if (!externalRulesPreview) return;
    await characterDatabase.rules.put(externalRulesPreview.rules);
    setRulesPackage(externalRulesPreview.rules);
    setExternalRulesPreview(null);
  }

  return (
    <main>
      <header>
        <h1>5eSheet</h1>
        <div className="actions">
          <button type="button" onClick={() => void create()}>New character</button>
          <button type="button" onClick={() => fileInputRef.current?.click()}>Import</button>
          <button type="button" onClick={() => rulesInputRef.current?.click()}>Import rules</button>
          <input
            ref={fileInputRef}
            hidden
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importFile(file);
              event.target.value = "";
            }}
          />
          <input
            ref={rulesInputRef}
            hidden
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importRules(file);
              event.target.value = "";
            }}
          />
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {externalPreview && (
        <section className="import-preview" aria-label="External character import preview">
          <h2>CC5.5e import preview</h2>
          <p>
            <strong>{externalPreview.character.name}</strong> · Level{" "}
            {externalPreview.character.level} · AC {externalPreview.character.armorClass}
          </p>
          {externalPreview.warnings.length > 0 && (
            <ul>
              {externalPreview.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <div className="actions">
            <button type="button" onClick={() => void confirmExternalImport()}>
              Confirm import
            </button>
            <button type="button" onClick={() => setExternalPreview(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
      {externalRulesPreview && (
        <section className="import-preview" aria-label="External rules import preview">
          <h2>External rules import preview</h2>
          <p>
            {externalRulesPreview.rules.records.length} records from{" "}
            {externalRulesPreview.rules.source}
          </p>
          {externalRulesPreview.warnings.length > 0 && (
            <ul>
              {externalRulesPreview.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <div className="actions">
            <button type="button" onClick={() => void confirmExternalRulesImport()}>
              Confirm import
            </button>
            <button type="button" onClick={() => setExternalRulesPreview(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
      {storageEstimate?.quota && storageEstimate?.usage !== undefined && (
        <p className="storage-health">
          Local storage: {Math.round(storageEstimate.usage / 1024)} KB of{" "}
          {Math.round(storageEstimate.quota / 1024)} KB
        </p>
      )}

      {rulesPackage && (
        <section className="subpanel rules-browser">
          <h2>Rules reference</h2>
          <label>
            Search {rulesPackage.edition} rules
            <input
              value={rulesQuery}
              onChange={(event) => setRulesQuery(event.target.value)}
              placeholder="Name or rule text"
            />
          </label>
          {searchRules(rulesPackage, rulesQuery).slice(0, 20).map((record) => (
            <article key={record.id}>
              <strong>{record.name}</strong>
              <span className="record-type">{record.type}</span>
              {record.text && <p>{record.text}</p>}
            </article>
          ))}
        </section>
      )}

      {characters.length === 0 ? (
        <section className="empty">
          <p>No characters saved locally.</p>
          <button type="button" onClick={() => void create()}>Create character</button>
        </section>
      ) : (
        <div className="layout">
          <nav aria-label="Characters">
            {characters.map((character) => (
              <button
                type="button"
                className={character.id === selectedId ? "character active" : "character"}
                key={character.id}
                onClick={() => setSelectedId(character.id)}
              >
                {character.name}
              </button>
            ))}
          </nav>

          {selected && (
            <section className="sheet" aria-label="Character sheet">
              <label>
                Character name
                <input
                  value={selected.name}
                  onChange={(event) => void updateSelected({ name: event.target.value })}
                />
              </label>
              <p className="edition">Rules edition: {selected.rulesEdition}</p>
              <div className="core-stats">
                <label>
                  Level
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={getCharacterLevel(selected)}
                    readOnly={selected.classLevels.length > 0}
                    onChange={(event) => void updateLevel(event.target.value)}
                  />
                </label>
                <label>
                  Proficiency bonus
                  <output>+{getProficiencyBonus(getCharacterLevel(selected))}</output>
                </label>
                <label>
                  Armor class
                  <input
                    type="number"
                    min="0"
                    value={selected.armorClass}
                    onChange={(event) => void updateArmorClass(event.target.value)}
                  />
                </label>
              </div>
              <section className="subpanel">
                <h2>Classes</h2>
                <button type="button" onClick={() => void addClassLevel()}>Add class</button>
                {selected.classLevels.map((classLevel) => (
                  <div className="row" key={classLevel.id}>
                    <input
                      aria-label="Class name"
                      value={classLevel.name}
                      onChange={(event) => void updateSelected({
                        classLevels: selected.classLevels.map((item) =>
                          item.id === classLevel.id
                            ? { ...item, name: event.target.value }
                            : item
                        )
                      })}
                    />
                    <input
                      aria-label={`${classLevel.name} level`}
                      type="number"
                      min="1"
                      max="20"
                      value={classLevel.level}
                      onChange={(event) => void updateSelected({
                        classLevels: selected.classLevels.map((item) =>
                          item.id === classLevel.id
                            ? { ...item, level: Math.max(1, Math.min(20, Number(event.target.value))) }
                            : item
                        )
                      })}
                    />
                  </div>
                ))}
                {selected.classLevels.length > 0 && (
                  <p>
                    Hit dice: {Object.entries(getHitDice(selected))
                      .map(([die, count]) => `${count}${die}`)
                      .join(", ")}
                  </p>
                )}
                {getMulticlassSpellSlots(selected) > 0 && (
                  <p>
                    Multiclass spell slot level: {getMulticlassSpellSlots(selected)}
                  </p>
                )}
              </section>
              <fieldset className="abilities">
                <legend>Ability scores</legend>
                {(Object.keys(selected.abilityScores) as AbilityName[]).map((ability) => {
                  const score = selected.abilityScores[ability];
                  const modifier = getAbilityModifier(score);
                  return (
                    <label key={ability}>
                      {ability}
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={score}
                        onChange={(event) => void updateAbilityScore(ability, event.target.value)}
                      />
                      <output>{modifier >= 0 ? "+" : ""}{modifier}</output>
                    </label>
                  );
                })}
              </fieldset>
              <fieldset className="skills">
                <legend>Skill proficiencies</legend>
                {SKILLS.map((skill) => {
                  const proficient = selected.skillProficiencies.includes(skill);
                  const modifier = getAbilityModifier(
                    selected.abilityScores[SKILL_ABILITIES[skill]]
                  ) + (proficient ? getProficiencyBonus(getCharacterLevel(selected)) : 0);
                  return (
                    <label key={skill}>
                      <input
                        type="checkbox"
                        checked={proficient}
                        onChange={() => void toggleSkill(skill)}
                      />
                      {skill}: {modifier >= 0 ? "+" : ""}{modifier}
                    </label>
                  );
                })}
              </fieldset>
              <div className="panel-grid">
                <section className="subpanel">
                  <h2>Rest and dice</h2>
                  <div className="actions">
                    <button type="button" onClick={() => void rest("short")}>Short rest</button>
                    <button type="button" onClick={() => void rest("long")}>Long rest</button>
                  </div>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = event.currentTarget;
                      const data = new FormData(form);
                      void rollDice(String(data.get("dice") || ""));
                    }}
                  >
                    <div className="roll-mode" aria-label="Roll mode">
                      {(["normal", "advantage", "disadvantage"] as RollMode[]).map((mode) => (
                        <label key={mode}>
                          <input
                            type="radio"
                            name="rollMode"
                            checked={rollMode === mode}
                            onChange={() => setRollMode(mode)}
                          />
                          {mode}
                        </label>
                      ))}
                    </div>
                    <label>
                      Dice expression
                      <input name="dice" defaultValue="1d20" />
                    </label>
                    <button type="submit">Roll</button>
                  </form>
                  {selected.diceHistory[0] && (
                    <p>
                      Last roll: {selected.diceHistory[0].expression} ={" "}
                      <strong>{selected.diceHistory[0].result}</strong>
                    </p>
                  )}
                </section>
                <section className="subpanel">
                  <h2>Resources</h2>
                  <button type="button" onClick={() => void addResource()}>Add resource</button>
                  {selected.resources.map((resource) => (
                    <div className="row" key={resource.id}>
                      <input
                        aria-label={`${resource.name} name`}
                        value={resource.name}
                        onChange={(event) => void updateSelected({
                          resources: selected.resources.map((item) =>
                            item.id === resource.id ? { ...item, name: event.target.value } : item
                          )
                        })}
                      />
                      <input
                        aria-label={`${resource.name} current`}
                        type="number"
                        min="0"
                        value={resource.current}
                        onChange={(event) => void updateSelected({
                          resources: selected.resources.map((item) =>
                            item.id === resource.id
                              ? { ...item, current: Math.max(0, Number(event.target.value)) }
                              : item
                          )
                        })}
                      />
                      <span>/ {resource.maximum}</span>
                      <button type="button" onClick={() => void spendResource(resource.id, 1)}>-1</button>
                    </div>
                  ))}
                </section>
              </div>
              <section className="subpanel">
                <h2>Spell slots</h2>
                <button
                  type="button"
                  onClick={() => void addSpellSlot()}
                  disabled={getNextAvailableSpellSlotLevel(selected.spellSlots) === null}
                >
                  Add spell level
                </button>
                {selected.spellSlots.map((slot) => (
                  <div className="row" key={slot.level}>
                    <strong>Level {slot.level}</strong>
                    <label>
                      Used/available
                      <input
                        type="number"
                        min="0"
                        value={slot.current}
                        onChange={(event) => void updateSpellSlot(slot.level, "current", event.target.value)}
                      />
                    </label>
                    <label>
                      Maximum
                      <input
                        type="number"
                        min="0"
                        value={slot.maximum}
                        onChange={(event) => void updateSpellSlot(slot.level, "maximum", event.target.value)}
                      />
                    </label>
                  </div>
                ))}
              </section>
              <div className="panel-grid">
                <section className="subpanel">
                  <h2>Prepared spells</h2>
                  <button type="button" onClick={() => void addPreparedSpell()}>Add spell</button>
                  {selected.preparedSpells.map((spell) => (
                    <div className="row" key={spell.id}>
                      <input
                        value={spell.name}
                        aria-label="Prepared spell name"
                        onChange={(event) => void updateSelected({
                          preparedSpells: selected.preparedSpells.map((item) =>
                            item.id === spell.id ? { ...item, name: event.target.value } : item
                          )
                        })}
                      />
                      <label>
                        <input
                          type="checkbox"
                          checked={spell.prepared}
                          onChange={(event) => void updateSelected({
                            preparedSpells: selected.preparedSpells.map((item) =>
                              item.id === spell.id ? { ...item, prepared: event.target.checked } : item
                            )
                          })}
                        />
                        Prepared
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={spell.concentration}
                          onChange={(event) => void updateSelected({
                            preparedSpells: selected.preparedSpells.map((item) =>
                              item.id === spell.id
                                ? { ...item, concentration: event.target.checked }
                                : item
                            )
                          })}
                        />
                        Concentration
                      </label>
                    </div>
                  ))}
                </section>
                <section className="subpanel">
                  <h2>Timed effects</h2>
                  <button type="button" onClick={() => void addEffect()}>Add effect</button>
                  {selected.effects.map((effect) => (
                    <div className="row" key={effect.id}>
                      <input
                        value={effect.name}
                        aria-label="Effect name"
                        onChange={(event) => void updateSelected({
                          effects: selected.effects.map((item) =>
                            item.id === effect.id ? { ...item, name: event.target.value } : item
                          )
                        })}
                      />
                      <input
                        type="number"
                        min="0"
                        value={effect.rounds}
                        aria-label="Effect rounds"
                        onChange={(event) => void updateSelected({
                          effects: selected.effects.map((item) =>
                            item.id === effect.id
                              ? { ...item, rounds: Math.max(0, Number(event.target.value)) }
                              : item
                          )
                        })}
                      />
                    </div>
                  ))}
                </section>
              </div>
              <div className="panel-grid">
                <section className="subpanel">
                  <h2>Concentration</h2>
                  <label>
                    Spell
                    <input
                      value={selected.concentrationSpell}
                      onChange={(event) => void updateSelected({
                        concentrationSpell: event.target.value
                      })}
                    />
                  </label>
                  <h3>Death saves</h3>
                  <label>
                    Successes
                    <input
                      type="number"
                      min="0"
                      max="3"
                      value={selected.deathSaves.successes}
                      onChange={(event) => void updateSelected({
                        deathSaves: {
                          ...selected.deathSaves,
                          successes: Math.max(0, Math.min(3, Number(event.target.value)))
                        }
                      })}
                    />
                  </label>
                  <label>
                    Failures
                    <input
                      type="number"
                      min="0"
                      max="3"
                      value={selected.deathSaves.failures}
                      onChange={(event) => void updateSelected({
                        deathSaves: {
                          ...selected.deathSaves,
                          failures: Math.max(0, Math.min(3, Number(event.target.value)))
                        }
                      })}
                    />
                  </label>
                </section>
                <section className="subpanel">
                  <h2>Session log</h2>
                  <button type="button" onClick={() => void addSessionLog()}>Add entry</button>
                  {selected.sessionLog.map((entry) => (
                    <label className="feature" key={entry.id}>
                      <small>{new Date(entry.timestamp).toLocaleString()}</small>
                      <textarea
                        value={entry.text}
                        onChange={(event) => void updateSelected({
                          sessionLog: selected.sessionLog.map((item) =>
                            item.id === entry.id ? { ...item, text: event.target.value } : item
                          )
                        })}
                      />
                    </label>
                  ))}
                </section>
              </div>
              <div className="panel-grid">
                <section className="subpanel">
                  <h2>Attacks</h2>
                  <button type="button" onClick={() => void addAttack()}>Add attack</button>
                  {selected.attacks.map((attack) => (
                    <div className="row" key={attack.id}>
                      <input
                        value={attack.name}
                        aria-label="Attack name"
                        onChange={(event) => void updateSelected({
                          attacks: selected.attacks.map((item) =>
                            item.id === attack.id ? { ...item, name: event.target.value } : item
                          )
                        })}
                      />
                      <input
                        value={attack.bonus}
                        aria-label="Attack bonus"
                        type="number"
                        onChange={(event) => void updateSelected({
                          attacks: selected.attacks.map((item) =>
                            item.id === attack.id ? { ...item, bonus: Number(event.target.value) } : item
                          )
                        })}
                      />
                      <input
                        value={attack.damage}
                        aria-label="Attack damage"
                        onChange={(event) => void updateSelected({
                          attacks: selected.attacks.map((item) =>
                            item.id === attack.id ? { ...item, damage: event.target.value } : item
                          )
                        })}
                      />
                    </div>
                  ))}
                </section>
                <section className="subpanel">
                  <h2>Inventory</h2>
                  <button type="button" onClick={() => void addInventoryItem()}>Add item</button>
                  {selected.inventory.map((item) => (
                    <div className="row" key={item.id}>
                      <input
                        value={item.name}
                        aria-label="Item name"
                        onChange={(event) => void updateSelected({
                          inventory: selected.inventory.map((entry) =>
                            entry.id === item.id ? { ...entry, name: event.target.value } : entry
                          )
                        })}
                      />
                      <input
                        value={item.quantity}
                        aria-label="Item quantity"
                        type="number"
                        min="0"
                        onChange={(event) => void updateSelected({
                          inventory: selected.inventory.map((entry) =>
                            entry.id === item.id
                              ? { ...entry, quantity: Math.max(0, Number(event.target.value)) }
                              : entry
                          )
                        })}
                      />
                    </div>
                  ))}
                </section>
              </div>
              <section className="subpanel">
                <h2>Features</h2>
                <button type="button" onClick={() => void addFeature()}>Add feature</button>
                {selected.features.map((feature) => (
                  <label className="feature" key={feature.id}>
                    <input
                      value={feature.name}
                      onChange={(event) => void updateSelected({
                        features: selected.features.map((item) =>
                          item.id === feature.id ? { ...item, name: event.target.value } : item
                        )
                      })}
                    />
                    <textarea
                      value={feature.description}
                      onChange={(event) => void updateSelected({
                        features: selected.features.map((item) =>
                          item.id === feature.id
                            ? { ...item, description: event.target.value }
                            : item
                        )
                      })}
                    />
                  </label>
                ))}
              </section>
              <fieldset className="conditions">
                <legend>Conditions</legend>
                {CONDITIONS.map((condition) => (
                  <label key={condition}>
                    <input
                      type="checkbox"
                      checked={selected.conditions.includes(condition)}
                      onChange={() => void toggleCondition(condition)}
                    />
                    {condition}
                  </label>
                ))}
              </fieldset>
              <label>
                Notes
                <textarea
                  rows={5}
                  value={selected.notes}
                  onChange={(event) => void updateSelected({ notes: event.target.value })}
                />
              </label>
              <fieldset className="saving-throws">
                <legend>Saving throw proficiencies</legend>
                {(Object.keys(selected.abilityScores) as AbilityName[]).map((ability) => {
                  const proficient = selected.savingThrowProficiencies.includes(ability);
                  const modifier = getAbilityModifier(selected.abilityScores[ability])
                    + (proficient ? getProficiencyBonus(getCharacterLevel(selected)) : 0);
                  return (
                    <label key={ability}>
                      <input
                        type="checkbox"
                        checked={proficient}
                        onChange={() => void toggleSavingThrow(ability)}
                      />
                      {ability}: {modifier >= 0 ? "+" : ""}{modifier}
                    </label>
                  );
                })}
              </fieldset>
              <div className="hit-points">
                {(["maximum", "current", "temporary"] as const).map((field) => (
                  <label key={field}>
                    {field[0].toUpperCase() + field.slice(1)} HP
                    <input
                      type="number"
                      min="0"
                      value={selected.hitPoints[field]}
                      onChange={(event) => void updateHitPoints(field, event.target.value)}
                    />
                  </label>
                ))}
              </div>
              <p>
                Carrying weight: {getEncumbrance(selected).totalWeight} lb /{" "}
                {getEncumbrance(selected).capacity} lb
              </p>
              <div className="actions">
                <button type="button" onClick={exportSelected}>Export</button>
                <button type="button" onClick={() => window.print()}>Print</button>
                <button type="button" onClick={() => void duplicateSelected()}>Duplicate</button>
                <button type="button" className="danger" onClick={() => void removeSelected()}>Delete</button>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
