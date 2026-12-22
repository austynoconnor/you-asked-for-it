# Chord Reporter

Learn stenography by taking the record at eight very silly trials.

Court reporters write whole words in one press by holding several keys at once. This game teaches the real thing: every stroke matches the default dictionary of [Plover](https://www.openstenoproject.org/), the free steno software.

- 8 trials, 90+ words, each trial adding a few new sounds
- Night Court: 60 seconds, as many words as you can write
- Works on a normal keyboard or a touch screen
- Tap mode for keyboards that cannot register many keys at once
- No sign-in, no tracking, no build step. Progress stays in your browser

## Run it

Open `index.html` in a browser. That is all. To host it, upload the folder to any static host.

## Add a trial

Everything lives in `js/cases.js`. Spell each word sound by sound (`cat: 'c=K a=A t=-T'`), then add a case that uses it. Run the checks with:

```
node --test test/steno.test.js
```

## Files

| File | What it does |
| --- | --- |
| `js/steno.js` | Key order, stroke parsing, paper tape |
| `js/cases.js` | Words, sounds, trials, jokes |
| `js/art.js` | All characters, drawn in SVG |
| `js/sound.js` | All sound, made with Web Audio |
| `js/game.js` | Screens, input and scoring |

MIT licensed.
