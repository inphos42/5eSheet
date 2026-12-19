# 5eSheet Preliminary Roadmap

Status: Phases 0-4 implemented in commits after the walking-skeleton baseline.
The Chromium end-to-end smoke test is configured, but this host could not launch
it without root-installed Linux browser libraries.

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

## Milestones

1. M1 - Offline character persistence and transfer.
2. M2 - Core 2024 character sheet.
3. M3 - 2024 multiclass and reference data support.
4. M4 - Session play features and print output.
5. M5 - Release candidate.

This roadmap is intentionally preliminary. Each milestone will end with a
reviewable demo, tests, and updated documentation.
