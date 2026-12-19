# Current State

## Delivery

5eSheet is a browser-first local PWA built with React, TypeScript, Vite,
IndexedDB, Zod, and a generated service worker.

The app runs without an account or backend. Character data and imported
2024 rules packages remain in browser storage. Exporting JSON creates a local
backup file.

## Implemented

- Create, duplicate, edit, save, reload, export, import, and delete characters.
- 2024 ability scores, ability modifiers, proficiency bonus, armor class,
  saving throws, and skill proficiencies.
- Current, maximum, and temporary hit points.
- Multiclass class levels, character level, hit-dice pools, and combined
  spellcaster slot level.
- Skills, resources, spell slots, attacks, features, inventory, conditions,
  and notes.
- Normal, advantage, and disadvantage d20 rolls.
- Short and long rests, prepared spells, concentration, death saves, timed
  effects, and a session log.
- Encumbrance calculation and local storage health.
- 2024 rules-package import and search.
- CC5.5e character JSON preview and confirmation import for a documented
  character envelope.
- Fight Club 5e XML compendium preview and normalized import for common
  compendium record tags.
- CC5.5e compendium JSON preview and normalized import.
- Print output and PWA offline caching.

## Data Model

The character format uses a versioned Zod schema. New characters use schema
version 2 and the `2024` rules edition. Character imports migrate older data
through schema defaults.

IndexedDB stores characters and rules packages. Character JSON and rules
packages are validated before mutation.

## Verification

- Vitest unit and persistence suites.
- Chromium Playwright walking-skeleton smoke test.
- TypeScript and Vite production build.
- Generated PWA manifest and service worker.

## Known Limits

- Rules-package imports are generic JSON adapters; content is not automatically
  scraped or redistributed.
- Raw CC5.5e and Fight Club 5e schemas remain source-format dependent. Actual
  application exports need representative fixtures before all fields can be mapped.
- Multiclass calculations cover common 2024 caster categories but need
  edition-specific reference data for complete class-specific validation.
- 2014 rules and mixed-edition characters are not supported.
- Live synchronization, accounts, and campaign servers are not implemented.
- Restricted Wizards of the Coast text is not bundled.
