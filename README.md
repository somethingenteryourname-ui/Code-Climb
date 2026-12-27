# Code Climb

A coding quiz app that adapts to you. Right answers make the questions harder and wrong answers make them easier.

- 12 subjects: Python basics, Roblox Luau, Java, Godot GDScript, HTML & CSS, JavaScript, bug hunting and algorithms
- 10 levels in each subject
- 240 written questions, plus question makers that build new ones with different numbers
- **Study:** 60 short lessons with a quick check after each. Python examples can be played one line at a time
- **Games:** Robot Run, Boss battles, Bug Squash, Type Drop, Lightning Round and Memory Match
- **Reasons to come back:** daily quests, badges, metres climbed, coins and gear for Nibble the robot
- A rainy city modelled and ray-traced in Blender, then lit live in the app. Drag to aim the drone's light, tap for lightning
- Works offline once it's installed

## Put it on an iPhone

1. In this repo, open **Settings → Pages**. Under **Branch**, pick `main` and `/ (root)`, then press **Save**.
2. Wait a minute or two, then open the site link shown on that page in **Safari**.
3. Tap **Share**, then **Add to Home Screen**.

Progress is saved on the phone. Deleting the app deletes the progress, so use **Progress → Copy my progress** first.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page and its styles |
| `app.js` | Rounds, levels, saving and every screen |
| `bank.js` | The written questions. Add your own here |
| `makers.js` | Builds new questions with random numbers |
| `lessons.js` | The Study lessons |
| `traces.js` | Recorded step-by-step runs of the Python examples |
| `games.js` | The six games and the Robot Run maps |
| `city.js` | Mixes the Blender light layers and adds rain, cars, the drone and lightning |
| `img/` | Everything rendered in Blender: the city, the hideout, the robot and its gear |
| `blender/` | The Blender scenes, as Python scripts |
| `scene.js` | Nibble the robot, sparks and sounds |
| `style.css` | Styles for everything except the basic quiz |
| `sw.js` | Makes it work offline |
| `manifest.webmanifest`, `icons/` | The app's name and icon |

## Add a question

Each row in `bank.js` is one question:

```js
[level, kind, question, code, answer, hint, why]
```

Kinds are `m` (multiple choice, right answer first), `f` (fill in the word), `t` (type the answer), `p` (match pairs) and `o` (put lines in order). Use `0` for the code when there isn't any.

## Render the city again

The scenes are Python scripts for Blender 5.3. In the `blender` folder:

```
pip install bpy==5.3.1 numpy pillow
python final.py            # the city, one picture for each kind of light (about 25 minutes)
python robot.py bots cars  # Nibble, the gear, the cars and the drone
python pack.py             # shrinks everything into img/
python room.py 72          # the hideout, saved as out/room.png
```
