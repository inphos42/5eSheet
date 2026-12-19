# 5eSheet Application Plan

## 1. Product Goal

5eSheet is a local-first web character sheet for D&D 5e players, inspired by
Sheetling and Fight Club 5e.

The app will manage characters, reference rules, track sheet state during
play, and import or export character data. Browser storage is the source of
truth; the app does not require an account or remote server.

This plan assumes:

- **Delivery:** an installable, responsive browser PWA.
- **Rules data:** 5etools-compatible JSON can be imported locally. Only
  legitimately available data, such as SRD or licensed data, will be bundled.
- **Rules edition:** 2024 rules are the default and MVP baseline. 2014 rules
  are not a launch target unless the app can support edition-specific data
  without weakening 2024 behavior.
- **State:** IndexedDB holds characters and settings locally.
- **Sharing:** export and import use versioned files, rather than cloud sync.

This assumption is a two-way door and can change without rebuilding the
domain model.

## 2. Requirements

### 2.1 EARS Requirements

- **REQ-001:** When a player creates a character, the system shall collect a
  name, ancestry, background, class, level, ability scores, alignment, and
  descriptive text.
- **REQ-002:** When a player changes a character field, the system shall
  persist the change locally.
- **REQ-003:** When a character is loaded, the system shall present derived
  values and known features without requiring an account or network connection.
- **REQ-004:** While 5e reference data is installed, the system shall allow
  lookup and attachment of supported races, backgrounds, classes, subclasses,
  spells, items, feats, and rules.
- **REQ-005:** If imported data uses an unsupported or newer schema, the
  system shall report a readable validation error and retain the existing
  character data.
- **REQ-006:** When a player exports a character, the system shall produce a
  portable JSON file containing character state and non-generated reference
  selections.
- **REQ-007:** When a player imports a character file, the system shall validate
  it before replacing or adding to local data.
- **REQ-008:** When a player rolls dice, the system shall record the expression,
  modifiers, result, and timestamp.
- **REQ-009:** When a player completes a rest or spends a resource, the system
  shall update or reset the configured resources and persist the result.
- **REQ-010:** When the app is offline, all installed features shall continue to
  operate from browser storage.
- **REQ-011:** When a player adds a class level, the system shall calculate
  character level, per-class levels, and multiclass-derived values while
  enforcing the rules selected for that character.
- **REQ-012:** When a player changes a multiclass configuration, the system
  shall recalculate proficiencies, hit points, hit dice, spellcasting, and
  class features according to the selected 2024 rules.
- **REQ-013:** When a character is created or loaded, the system shall default
  to 2024 rules and clearly identify edition-specific derived values.
- **REQ-014:** When the player imports an external character or compendium,
  the system shall detect the source format, preview normalized results, and
  require confirmation before mutating local data.
- **REQ-015:** When an external CC5.5e or Fight Club 5e field cannot be mapped
  safely, the system shall report it as unsupported and shall not silently
  invent a rule value.
- **REQ-016:** When an external character or rules package is imported, the
  system shall preserve source format, source name, schema version, and import
  provenance.

### 2.2 Cockburn Use Cases

#### UC-1 Create and maintain a character

- **Primary actor:** Player
- **Goal:** Create and update a playable character sheet.
- **Success:** The character remains valid and saved locally.
- **Extensions:** Undo an edit; duplicate a character; delete a character.

#### UC-2 Import rules and a character

- **Primary actor:** Player
- **Goal:** Add local reference data or recover a character.
- **Success:** Imported records are validated and visible in the app.
- **Extensions:** Resolve missing reference IDs; reject incompatible versions.

#### UC-3 Use the sheet during a session

- **Primary actor:** Player
- **Goal:** Update combat and session state quickly.
- **Success:** HP, AC, attacks, spells, checks, resources, effects, and rolls
  reflect the current state.
- **Extensions:** Undo the latest action; take a short or long rest.

#### UC-5 Configure multiclass progression

- **Primary actor:** Player
- **Goal:** Add or change one or more class levels.
- **Success:** Character level, class levels, prerequisites, proficiencies,
  hit dice, features, and spellcasting reflect the multiclass configuration.
- **Extensions:** Apply a level at the next level-up; preview changes before
  committing them; remove a class level through a migration-safe edit.

#### UC-6 Import external characters and compendiums

- **Primary actor:** Player
- **Goal:** Bring authorized character or rules data from CC5.5e, Fight Club
  5e, or 5etools-compatible sources into local storage.
- **Success:** The source is identified, records are previewed, unmapped fields
  are visible, and confirmed data is normalized into 5eSheet schemas.
- **Extensions:** Import character JSON/XML; import compendium XML/JSON;
  resolve missing source records; reject incompatible or malformed exports.

#### UC-4 Share or back up a character

- **Primary actor:** Player
- **Goal:** Move character data without a cloud account.
- **Success:** A backup can be imported safely on another device.
- **Extensions:** Export only character state or include reference selections.

## 3. Quality Attribute Scenarios

- **QAS-1 Local availability:** After the app and reference data are installed,
  95% of normal sheet actions succeed while offline.
- **QAS-2 Save reliability:** A successful save is visible after reload.
  A failed save is shown explicitly and does not claim success.
- **QAS-3 Large sheets:** Character and reference lists remain usable with at
  least 500 spells, 1,000 items, and 50 characters stored locally.
- **QAS-4 Input validation:** Invalid imported JSON or unsupported references
  produce a field-level or record-level error before mutation.
- **QAS-5 Browser portability:** Core character workflows work in current
  Chrome, Edge, Firefox, and Safari releases.
- **QAS-6 Privacy:** No character data leaves the device unless the player
  initiates export or an explicitly documented feature.
- **QAS-7 Undo safety:** A destructive character action requires confirmation
  and offers a reversible in-app deletion state.
- **QAS-8 Accessibility:** Keyboard navigation and screen-reader labels cover
  character editing and common game actions.

The response measures above are planning targets, not yet implementation
benchmarks.

## 4. Domain Model

### Bounded contexts

1. **Character Sheet:** character identity, abilities, progression, combat
   state, inventory, spellcasting, features, notes, and custom values.
2. **Rules Reference:** versioned, normalized 5e records used by the sheet.
3. **Dice:** expressions, rolls, modifiers, and roll history.
4. **Persistence:** snapshots, migrations, backups, and local storage.
5. **Import/Export:** portable character and rules-package adapters.

### Initial aggregates

- `Character` is the aggregate root.
- `AbilityScores`, `HitPoints`, `ResourcePool`, `InventoryItem`,
  `ClassLevelSet`, `SpellSlotSet`, and `DiceRoll` are value or entity components.
- `CharacterSnapshot` is an immutable export or persistence representation.
- `RulesPackage` owns normalized records and source/package provenance.

### Ubiquitous language

Use D&D terms consistently: "character", "ancestry", "class", "subclass",
"feature", "attack", "spell", "prepared", "attuned", "rest", "resource", and
"effect". Avoid UI-specific names for domain concepts.

Multiclass concepts use "character level", "class level", "class level set",
"multiclass prerequisite", "multiclass proficiency", "hit-die pool",
"combined spellcasting", and "level-up".

## 5. Architecture

### Chosen architecture

- PWA with a TypeScript UI.
- Domain logic isolated from React/browser APIs.
- Ports for persistence and rules-data access.
- IndexedDB adapter for browser storage.
- File System / download adapters for import and export.
- Service worker for offline shell and installed assets.
- No remote state, account system, or backend in the initial release.

### C4 Context

```text
[Player] -> [5eSheet PWA] -> [Browser IndexedDB]
                         -> [Local rules package file]
                         -> [Character backup file]
```

### C4 Container

```text
[PWA shell]
  -> [Character editor]
  -> [Rules/reference search]
  -> [Dice service]
  -> [Domain model]
       -> [Persistence port] -> [IndexedDB adapter]
       -> [Rules port]       -> [Local JSON adapter]
       -> [File port]        -> [Import/export adapter]
```

The initial UI and domain package boundaries should prevent persistence or
schema details from leaking into domain services.

## 6. Technology and Repository Shape

The repository starts nearly empty, so this plan proposes:

- TypeScript, React, Vite, and a PWA plugin.
- Vitest for domain and integration tests.
- Playwright for critical offline and browser workflows.
- IndexedDB through a small well-owned persistence adapter.
- Zod or another schema library for import and migration validation.
- CSS modules or a lightweight component system with no server dependency.

No framework decision is a one-way door. Keep adapter seams stable while
prototyping.

```text
src/
  app/          composition and routes
  character/    character domain and workflow
  rules/        rules-data ports and adapters
  dice/         dice domain
  persistence/  IndexedDB and migrations
  transfer/     import/export validation
  test/         fixtures and test builders
```

## 7. Data and Rule Coverage

### Reference data

Support import and normalization of 5etools-style JSON rather than scraping a
website or assuming a proprietary API. A source adapter should preserve:

- Source book and source-page provenance.
- Record ID and schema version.
- Rule text as structured text plus safe plain-text rendering.
- Links to prerequisite records.

### External interoperability

External formats belong behind source-specific anti-corruption adapters:

- `cc55eCharacterAdapter` maps an exported CC5.5e character to a character
  snapshot.
- `cc55eCompendiumAdapter` maps CC5.5e compendium data to rules records.
- `fightClubCharacterAdapter` maps exported Fight Club 5e character data.
- `fightClubCompendiumAdapter` maps Fight Club 5e XML compendiums.
- `fiveToolsRulesAdapter` maps normalized 5etools-compatible JSON packages.

Every adapter shall:

- Detect source format and exporter/schema version before parsing.
- Preserve source provenance and raw record identity.
- Map only fields with a documented source-to-target rule.
- Emit field-level warnings for unsupported or ambiguous values.
- Produce no partial mutation before user confirmation.
- Remain optional and edition-aware.

### Copyright boundary

Do not copy, scrape, bundle, or redistribute restricted WotC or 5etools
content without authority. The repository may include open SRD-derived fixtures
and generated schema examples. Import/export must be based on the user's
own local data and app-owned character state.

### Rules engine

Build from domain rules, not from untrusted JSON. Start with generic resources,
value modifiers, and explicit rule engines. Do not encode book text directly
into UI components.

Initial rule areas:

- Ability modifiers and saving throws.
- Skill and proficiency calculations.
- Multiclass prerequisites, character and class levels, and granted proficiencies.
- Multiclass hit points and hit-die pools.
- Combined spellcasting and Pact Magic under the 2024 rules.
- HP, temporary HP, death saves, and resistances.
- Spell slots, prepared spells, concentration, and class-specific resources.
- Actions, bonus actions, reactions, and custom features.
- Short and long rest rules.
- Conditions and effects.
- Advantage, disadvantage, dice expressions, and roll history.

## 8. Significant ADRs

| Decision | Recommendation | Decision type |
| --- | --- | --- |
| State authority | IndexedDB, not a remote database | One-way at first; reversible by adapter |
| Delivery | Installable PWA | Two-way |
| Rules import | User-supplied 5etools-compatible JSON adapter | Two-way |
| Character format | Versioned JSON schema and migrations | One-way once shared with users |
| Sharing | Export/import rather than live sync | Two-way |
| UI framework | React plus Vite | Two-way |
| Domain architecture | Hexagonal, framework-independent core | Two-way |
| External interoperability | Source-specific adapters; normalized domain import | Two-way |

## 9. Delivery Roadmap

### Walking skeleton

Create one character, persist it in IndexedDB, reload it, edit HP, and export
and import the character while offline.

### Must Have (MVP)

- **S-1:** Character roster, create, duplicate, delete, and local save.
- **S-2:** Core 2024 ability, proficiency, combat, and AC
  fields with derived values clearly marked.
- **S-3:** Multiclass progression with per-class levels, character level,
  prerequisites, granted proficiencies, hit dice, features, and spellcasting.
- **S-4:** HP, death saves, hit dice, spell slots, and custom resources.
- **S-5:** Attacks and reusable features.
- **S-6:** Inventory and encumbrance.
- **S-7:** Dice roller with advantage, disadvantage, and roll history.
- **S-8:** Import/export and schema migration.
- **S-9:** Offline PWA install.

### Should Have

- Rules-package import and reference search.
- Character sheet print/PDF view.
- Conditions and timed effects.
- Rest automation and session log.
- Spell filters, prepared lists, and concentration tracking.
- Custom rule modules and homebrew records.
- Optional browser-to-browser sharing of exported files.

### Could Have

- Optional local AI-assisted summaries.
- On-device voice roll commands.
- Community themes.
- Dice-roller integrations.
- Campaign-level local storage.

### Won't Have Initially

- Central account, server, or remote database.
- Live multiplayer synchronization.
- Automatic scraping or redistribution of third-party rule data.
- 2014 rules as the launch edition or mixed-edition character support.
- Full DM tools or encounter automation.

## 10. Vertical Slices

1. **Persistence skeleton:** create and reload a character.
2. **Core sheet:** edit ability scores and see derived modifiers.
3. **Multiclass progression:** add class levels and verify derived proficiencies,
   hit dice, features, and spellcasting.
4. **Combat:** change HP, roll an attack, apply damage, and rest.
5. **Resources:** add and spend a custom resource.
6. **Spells:** import a minimal data fixture, assign spells, and track slots.
7. **Transfer:** export, delete, import, and verify a character.
8. **Offline:** install the PWA and run primary workflows without network access.
9. **Reference:** import a rules package and search supported records.
10. **External character import:** preview and import a CC5.5e character fixture.
11. **External compendium import:** preview and import a CC5.5e or Fight Club
    5e compendium fixture.

Each slice ends with passing tests, documentation, and a demoable workflow.

## 11. Test Strategy

### Acceptance scenarios

```gherkin
Feature: Character persistence
  Scenario: Saving a character survives reload
    Given a named character exists
    When I change its maximum HP to 18
    And I reload the application
    Then the character's maximum HP is 18

Feature: Import validation
  Scenario: Rejecting an invalid character
    Given a character export with an unknown schema version
    When I import the export
    Then the character is not changed
    And an incompatible-schema error is displayed

Feature: Derived abilities
  Scenario: Calculating a modifier
    Given an ability score of 15
    When the sheet calculates that ability
    Then it displays a modifier of +2

Feature: Offline use
  Scenario: Installing and opening the app offline
    Given the PWA and rules package are installed
    When the device is offline
    Then I can create and save a character

Feature: Dice rolls
  Scenario: Rolling with advantage
    Given advantage is selected
    When I roll 1d20
    Then the result is the higher of two d20 rolls
    And both d20 rolls are retained

Feature: Multiclass progression
  Scenario: Adding a second class
    Given a character has Fighter level 3
    And the character meets the Wizard multiclass prerequisites
    And the selected rules edition is 2024
    When I add Wizard level 2
    Then the character level is 5
    And the Fighter class level is 3
    And the Wizard class level is 2
    And the sheet grants the Wizard multiclass proficiencies
    And the hit-die pool includes d10 and d6 hit dice
    And combined spell slots are calculated for the multiclassed caster

Feature: External character import
  Scenario: Previewing a CC5.5e character
    Given a supported CC5.5e character export is selected
    And the character contains unmapped source fields
    When the import preview is calculated
    Then the mapped character values are shown
    And the unmapped fields are listed as warnings
    And no local character is changed until confirmation

Feature: External compendium import
  Scenario: Rejecting an unsupported compendium
    Given a compendium with an unknown source schema
    When the player imports it
    Then no rules records are added
    And a readable unsupported-format error is displayed
```

Test expectations:

- Property-based tests for modifiers, expressions, and rest calculations.
- Contract tests for import/export adapters and IndexedDB migrations.
- Integration tests for persistence and PWA offline behavior.
- Browser tests for the walking skeleton and each vertical slice.
- Mutation testing for core rule calculations before MVP release.

## 12. Implementation Risks

- **Rules completeness:** No finite schema can represent every published
  optional rule. Mitigate with explicit support levels and extensible custom
  fields.
- **Licensing:** Restricted content creates redistribution risk. Mitigate with
  local import and no bundled restricted text.
- **Derived-state drift:** Calculated values can contradict source fields.
  Mitigate with one calculation service and derived-value provenance.
- **Offline storage limits:** Browser storage can fail or be cleared. Mitigate
  with explicit export reminders and storage failure messages.
- **Schema migration:** Character files can outlive app versions. Mitigate with
  versioned schemas and forward-safe validation.
- **Data source variance:** 5etools-compatible packages can differ by source.
  Mitigate with fixtures, contract tests, and a normalization adapter.

## 13. Definition of Done

A slice is done when:

- Its use case and Gherkin scenario pass.
- Domain rules are covered by unit or property tests.
- Persistence and import behavior preserve existing state on failure.
- Keyboard, offline, and responsive behavior are checked.
- Documentation and migration notes are updated.
- No restricted content is introduced accidentally.
- No failing build, lint check, or test warning remains.

## 14. Recommended Next Step

Start with the walking skeleton using only a deliberately small open SRD fixture:
create, edit, save, reload, export, and import a character. This proves the
hardest local-first boundaries before rule coverage expands.
