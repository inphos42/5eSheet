# 5eSheet Preliminary Roadmap

Status: Phases 0-4 implemented in commits after the walking-skeleton baseline.
The Chromium end-to-end walking-skeleton smoke test is installed and passing.

## Phase 0: Walking Skeleton

**Exit criterion:** A player can create, edit, save, reload, export, import,
and delete a minimal character while offline.

- Create the React and TypeScript application shell.
- Add the character domain model and import/export schemas.
- Add IndexedDB persistence and storage failure handling.
- Add a minimal character editor with HP editing.
- Add offline service-worker behavior.
- Add unit, persistence, and browser acceptance tests.

## Phase 1: Core 2024 Character Sheet

**Exit criterion:** A 2024 character can be maintained without third-party
account or network services.

- Character roster and create/duplicate/delete workflows.
- 2024 abilities, saves, skills, proficiency, AC, and HP.
- Hit dice, spell slots, custom resources, attacks, features, and inventory.
- Dice roll expressions and advantage/disadvantage.
- Rest and damage workflows.

## Phase 2: Rules and Multiclassing

**Exit criterion:** 2024 multiclass characters and locally imported rule
records calculate and present consistently.

- Character and class level progression.
- Multiclass prerequisites and granted proficiencies.
- 2024 hit-dice pools and combined spellcasting.
- Class, subclass, ancestry, background, feat, spell, item, and feature data.
- Edition and record provenance.

## Phase 3: Play and Transfer

**Exit criterion:** The app is useful for regular play and safe backup.

- Effects, conditions, concentration, and session notes.
- Prepared spell lists and automated rests.
- Print or PDF output.
- Versioned character and rules-package import/export.
- Storage health and backup reminders.

## Phase 4: Quality and Distribution

**Exit criterion:** The PWA is tested, accessible, and maintainable.

- Browser compatibility and responsive layout checks.
- Accessibility and keyboard workflow checks.
- Property and mutation testing for core rule calculations.
- Installable PWA packaging and release notes.
- Optional desktop wrapper only after PWA behavior is stable.

## Phase 5: External Format Interoperability

**Exit criterion:** Authorized CC5.5e and Fight Club 5e exports can be previewed,
validated, normalized, and imported without silent field loss.

### Phase 5A: Format discovery spike

- Obtain representative, authorized, anonymized character and compendium
  fixtures for CC5.5e and Fight Club 5e.
- Document exact source formats and exporter/schema versions.
- Define source-to-5eSheet field mappings and unmapped-field behavior.
- Throw away exploratory parser code after fixtures and contracts are proven.

### Phase 5B: CC5.5e character import

- Detect supported CC5.5e character exports.
- Parse identity, edition, abilities, level/class, HP, AC, proficiencies,
  inventory, spells, attacks, features, and resources.
- Present a preview with mapped values and warnings.
- Commit only after explicit confirmation.

### Phase 5C: CC5.5e and Fight Club 5e compendium import

- Detect supported JSON/XML compendium structures.
- Normalize spells, items, ancestries, backgrounds, classes, subclasses,
  feats, and rules.
- Preserve source, exporter, record ID, and source-page provenance.
- Reject malformed, unknown, or mixed-edition packages safely.

### Phase 5D: 5etools compatibility

- Add a normalized 5etools-compatible JSON adapter.
- Cover user-supplied, legally usable data only.
- Add source-format fixtures and migration tests.

### Phase 5 exit criteria

- Character import preview has no silent data loss.
- Unsupported fields are visible and downloadable in the preview report.
- Imported records survive reload and transfer.
- No restricted content is bundled or scraped.
- Unit, adapter-contract, persistence, and browser tests pass.

Status: Character preview, CC5.5e JSON compendiums, and Fight Club 5e XML
compendiums are implemented behind adapter boundaries. Raw CC5.5e/Fight Club
5e character and exporter-specific field coverage still require representative
fixtures and contract tests.

## Milestones

1. M1 - Offline character persistence and transfer.
2. M2 - Core 2024 character sheet.
3. M3 - 2024 multiclass and reference data support.
4. M4 - Session play features and print output.
5. M5 - Release candidate.
6. M6 - External character and compendium interoperability.

This roadmap is intentionally preliminary. Each milestone will end with a
reviewable demo, tests, and updated documentation.
