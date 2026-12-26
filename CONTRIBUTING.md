# Contributing

Bug reports, languages and ideas are welcome.

## How the card is put together

| File | What it does |
|---|---|
| `src/card.js` | The card: reads Home Assistant, decides what every view says, and draws the particles |
| `src/shapes.js` | One function for each shape. It returns a position and a brightness for every particle |
| `src/teeth.js` | Draws the teeth and gums as lit 3D surfaces |
| `src/entities.js` | Finds the sensors on the chosen devices |
| `src/i18n.js` | All text |
| `src/style.js` | The styles and the typefaces |

Every particle always has somewhere to be. When you open a view, it gets a new target, and a small spring pulls it there. That is the whole trick behind the change from one shape to another.

## Add a language

1. Copy `en` in `src/i18n.js` and translate it. Keep the names of the keys.
2. Add it to `LANGUAGES`, to `pick`, and to the language list in `getConfigForm` in `src/card.js`.

## Add a view

1. Add the shape to `SHAPES` in `src/shapes.js`.
2. Add it to `VIEWS`, `NEEDS` and `SWAY` in `src/card.js`, and say what it shows in `read()`.
3. Add its name to both languages.

## Before you send a pull request

```bash
npm run build
python3 test/test.py
```

`dist/` is part of the repository, because HACS downloads it from there. `python3 tools/pictures.py` makes the pictures in `docs/` again. They only use made-up numbers, so please never add screenshots with real health data or addresses.
