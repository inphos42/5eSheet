# 5eSheet

Local-first D&D 5e character sheet PWA.

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm test
npm run build
npm run test:e2e
```

Characters and settings are stored in browser IndexedDB. Character JSON files
can be exported and imported for backup or transfer. The app ships without a
backend and does not send character data to a server.

## Documentation

- [User manual](MANUAL.md)
- [Current implementation state](docs/CURRENT_STATE.md)
- [Preliminary roadmap](ROADMAP.md)
- [Application plan](PLAN.md)