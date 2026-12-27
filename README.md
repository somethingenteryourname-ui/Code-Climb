# Code Climb

A coding quiz app that adapts to you. Right answers make the questions harder and wrong answers make them easier.

- 12 subjects: Python basics, Roblox Luau, Java, Godot GDScript, HTML & CSS, JavaScript, bug hunting and algorithms
- 10 levels in each subject
- 240 written questions, plus question makers that build new ones with different numbers
- Works offline once it's installed

## Put it on an iPhone

1. In this repo, open **Settings → Pages**. Under **Branch**, pick `main` and `/ (root)`, then press **Save**.
2. Wait a minute or two, then open the site link shown on that page in **Safari**.
3. Tap **Share**, then **Add to Home Screen**.

Progress is saved on the phone. Deleting the app deletes the progress.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page and its styles |
| `app.js` | Rounds, levels, saving and every screen |
| `bank.js` | The written questions. Add your own here |
| `makers.js` | Builds new questions with random numbers |
| `sw.js` | Makes it work offline |
| `manifest.webmanifest`, `icons/` | The app's name and icon |

## Add a question

Each row in `bank.js` is one question:

```js
[level, kind, question, code, answer, hint, why]
```

Kinds are `m` (multiple choice, right answer first), `f` (fill in the word), `t` (type the answer), `p` (match pairs) and `o` (put lines in order). Use `0` for the code when there isn't any.
