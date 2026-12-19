# 5eSheet Manual

## Start the app

For a local development session:

```bash
npm install
npm run dev
```

Open the URL printed by Vite. The app is installable as a PWA in supported
browsers.

## Create a character

1. Select **New character**.
2. Enter the character name.
3. Edit level, armor class, ability scores, and hit points.
4. Mark saving throw and skill proficiencies as needed.

Edits are saved to IndexedDB automatically.

## Manage combat and play state

- Change current, maximum, or temporary HP in the hit-point fields.
- Use **Short rest** or **Long rest** to apply rest behavior.
- Spend configured resources with the resource controls.
- Add attacks and features and edit inventory items.
- Add prepared spells, conditions, timed effects, and session-log entries.
- Set the concentration spell and death-save successes or failures.

The app keeps dice expressions and the latest 50 rolls for the selected
character.

## Roll dice

Enter an expression such as `1d20`, `2d6`, or `1d20+5`, then select **Roll**.
For a d20, choose **Normal**, **Advantage**, or **Disadvantage** before rolling.
Advantage keeps both d20 rolls and uses the higher result. Disadvantage keeps
both rolls and uses the lower result.

## Configure multiclassing

1. In **Classes**, select **Add class**.
2. Enter the class name and class level.
3. Add other classes as needed.

The character level is the sum of class levels. The app shows a separate hit-die
pool and an estimated 2024 combined spellcaster slot level for supported
caster categories.

## Import rules

Select **Import rules** and choose a local 2024 JSON rules package. The package
must use the app's supported schema:

```json
{
  "schemaVersion": 1,
  "edition": "2024",
  "source": "Your local source",
  "records": [
    {
      "id": "example-record",
      "name": "Example",
      "type": "rule",
      "text": "Example rule text"
    }
  ]
}
```

Supported record types are:

- `ancestry`
- `background`
- `class`
- `subclass`
- `spell`
- `item`
- `feat`
- `rule`

Search by name, record text, or record type. Do not import restricted content
unless you are legally authorized to use it.

## Back up characters

Select **Export** on the character sheet. Store the downloaded
`.5esheet.json` file somewhere you control.

To restore or transfer it:

1. Select **Import**.
2. Choose the JSON backup.
3. Confirm that the character appears in the roster.

An invalid or incompatible file produces an error and does not replace the
selected character.

## Duplicate or delete

Select **Duplicate** to copy the character under a new local ID. Select
**Delete** to remove the selected character from local storage.

## Print

Select **Print** to open the browser print dialog. The print stylesheet hides
the character roster and controls and presents the character sheet as a
document.

## Storage and privacy

Character data is stored locally in IndexedDB. It is not sent to a server.
Clearing browser site data can remove characters and imported rules. Export
important characters as JSON backups.

## External compendium imports

Select **Import rules** with a supported Fight Club 5e XML compendium or
CC5.5e rules envelope. Review the record count and warnings, then confirm the
import.

Direct 5etools imports are not available. Use a locally authored or authorized
2024 rules package that matches 5eSheet's documented JSON schema.
