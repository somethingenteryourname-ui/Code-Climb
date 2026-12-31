/* The Study missions. Each lesson in lessons.js becomes one mission with three locks:
   p  guess what the first example does, before anything is explained. Just wrong answers, or { a: question, r: right, w: wrong }
   f  repair the second example: [missing piece, wrong, wrong]. A 4th item is a question, a 5th and 6th are other code and its output
   h  hack the code: [goal, code with {{choice|choice}} slots, what it must print, results]. The first choice is the starting one.
      For Python, Java, JavaScript and Luau, runs.js holds what every combination really prints. */
const PLACES = {
  vars: 'the noodle bar', logic: 'the night cafe', loops: 'the arcade', funcs: 'the old hotel', lists: 'the data tower', luau: 'the robot workshop',
  java: 'the block museum', gd: 'the engine room', html: 'the billboard', js: 'the signal station', bugs: 'the bug lab', algo: 'the city vault',
};
const FLOORS = ['the front door', 'the first floor', 'the server room', 'the control room', 'the roof'];
const MISSIONS = {
vars: [
{ p: ['score', '"10"'], f: ['+', '-', '*'], h: ['Make it say that x is text (a str).', 'x = {{42|4.2|"42"|True}}\nprint(type(x))', "<class 'str'>"] },
{ p: ['10\n10', '55\n55'], f: ['%', '/', '*'], h: ['Only one of these names is allowed. Pick it so the code runs.', '{{1player|player-1|player one|player_1}} = "Zoe"\nprint("Welcome!")', 'Welcome!'] },
{ p: ['73\n73', '10\n10'], f: ['//', '/', '%'], h: ['The code crashes. Make it print 15.', 'typed = "12"\nage = {{typed|str(typed)|int(typed)}}\nprint(age + {{1|2|3}})', '15'] },
{ p: ['You have coins * 2 coins', 'You have 62 coins'], f: ['1:4', '1:3', '0:4'], h: ['Adding to b also changes a. Stop the leak, so a stays [1, 2].', 'a = [1, 2]\nb = {{a|a.copy()}}\nb.append(3)\nprint(a)', '[1, 2]'] },
{ p: ['9', 'An error'], f: ['round', 'int', 'str'], h: ['Swap the two values, so it prints 2 1.', 'a, b = 1, 2\na, b = {{a, b|b, a|b, b}}\nprint(a, b)', '2 1'] },
],
logic: [
{ p: ['True\nTrue\nFalse', 'False\nFalse\nTrue'], f: ['if', 'for', 'else'], h: ['It is about to pour. Make Nibble bring the umbrella.', 'raining = {{False|True}}\nif raining:\n    print("umbrella")\nelse:\n    print("sunglasses")', 'umbrella'] },
{ p: ['strong', 'down'], f: ['or', 'and', 'not'], h: ['The alarm is off, but the door stays shut. Open it.', 'alarm = False\nif {{alarm|not alarm|alarm and True}}:\n    print("door opens")\nelse:\n    print("still shut")', 'door opens'] },
{ p: ['True\nFalse', 'False\nTrue'], f: ['else', 'elif', 'if'], h: ['Make it print both A and B.', 'x = {{3|6|10}}\nif x > 5:\n    print("A")\n{{elif|if}} x > 8:\n    print("B")', 'A\nB'] },
{ p: ['hi', 'An error'], f: ['or', 'and', 'not'], h: ['Make it print even.', 'x = {{7|9|4}}\nprint("odd" if x % 2 else "even")', 'even'] },
{ p: ['False\nTrue', 'False\nFalse'], f: ['or', 'and', 'not'], h: ['Brackets change who goes first. Make it print False.', 'print({{True or False and False|(True or False) and False}})', 'False'] },
],
loops: [
{ p: ['jump\njump', 'jump\njump\njump\njump'], f: ['4', '3', '5'], h: ['Nibble needs to go exactly 4 times.', 'fuel = {{1|2|3|4|5}}\nwhile fuel > 0:\n    print("go")\n    fuel = fuel - 1', 'go\ngo\ngo\ngo'] },
{ p: ['2\n3\n4\n5', '3\n4\n5'], f: ['+=', '=', '-='], h: ['The loop breaks too early. Let all three numbers through.', 'for n in [3, 8, 5]:\n    if n > {{6|2|9}}:\n        break\n    print(n)', '3\n8\n5'] },
{ p: ['0 1', '0 1 2 3 4'], f: ['-3', '3', '-1'], h: ['Draw 2 rows with 3 stars in each.', 'for row in range({{1|2|3}}):\n    for col in range({{1|2|3}}):\n        print("*", end="")\n    print()', '***\n***'] },
{ p: ['1 a\n2 b\n3 c', 'a 0\nb 1\nc 2'], f: ['zip', 'len', 'range'], h: ['Get the else to run, so it prints no evens.', 'for n in [1, {{4|3}}, 5]:\n    if n % 2 == 0:\n        break\nelse:\n    print("no evens")', 'no evens'] },
{ p: ['[1, 2, 3]', '[1, 2, 2, 3]'], f: ['range(i)', 'range(4)', 'range(j)'], h: ['The second sum is empty. Make both print 14.', 'g = {{(n * n for n in range(4))|[n * n for n in range(4)]}}\nprint(sum(g))\nprint(sum(g))', '14\n14'] },
],
funcs: [
{ p: ['hi', 'hi\nhi\nhi'], f: ['name', '"Zoe"', 'hi'], h: ['Nibble needs exactly 100 health.', 'def heal(hp):\n    print(hp + {{10|25|50}})\n\nheal({{20|50}})', '100'] },
{ p: ['8', '5'], f: ['w * h', 'w + h', 'w, h'], h: ['Make it say Hi boss. The default name is used when you give nothing.', 'def greet(name="{{friend|boss|stranger}}"):\n    return "Hi " + name\n\nprint(greet({{"Sam"|}}))', 'Hi boss'] },
{ p: ['fine', 'too low\nfine'], f: ['return', 'print', 'def', 'This prints None, because nothing comes back out. Which word fixes it?', 'def f():\n    x = 1\n    return x\n\nprint(f())', '1'], h: ['Make it work out 2 to the power of 5, which is 32.', 'def power(base, exp):\n    return base ** exp\n\nprint(power({{exp|base}}=2, {{base|exp}}=5))', '32'] },
{ p: ['0', '1'], f: ['*nums', 'nums', 'nums=0'], h: ['Turn [1, 2, 3] into [10, 20, 30].', 'print(list(map(lambda x: x {{+ 1|* 2|* 10|- 1}}, [1, 2, 3])))', '[10, 20, 30]'] },
{ p: ['3', '8'], f: ['@loud', 'loud', 'def loud'], h: ['Make the two values add up to 14.', 'def g():\n    yield {{1|5}}\n    yield {{2|9}}\n\nit = g()\nprint(next(it) + next(it))', '14'] },
],
lists: [
{ p: ['cat dog fish', 'pets'], f: ['[0]', '[1]', '[2]'], h: ['Pack the bag: map, then rope, then lamp.', 'bag = ["map"]\nbag.append("{{rock|rope|lamp}}")\nbag.append("{{rock|rope|lamp}}")\nprint(bag)', "['map', 'rope', 'lamp']"] },
{ p: ['15', '2'], f: ['-1', '0', '3'], h: ['Make it print 50.', 'coins = {"Sam": 12, "Mia": 30}\nprint(coins["{{Sam|Mia}}"] + {{5|10|20}})', '50'] },
{ p: ['[3, 1, 2]', '[3, 2, 1]'], f: ['1:3', '1:2', '2:4'], h: ['Max isn\'t in there, so it crashes. Make it print 0.', 'coins = {"Sam": 12}\nprint(coins{{["Max"]|.get("Max", 0)|.get("Sam", 0)}})', '0'] },
{ p: ['[2, 4, 6]', '[2, 3]'], f: ['set', 'list', 'str'], h: ['Keep x safe, and give y a 9.', 'x = [1, 2, 3]\ny = {{x|x[:]}}\ny.append({{4|9}})\nprint(x, y)', '[1, 2, 3] [1, 2, 3, 9]'] },
{ p: ['[[5, 0], [5, 0]]', '[[5, 5], [0, 0]]'], f: ['len', 'str', 'max'], h: ['A list can\'t be a key, so it crashes. Find something that can.', 'spot = {{[0, 1]|(0, 1)}}\nworld = {spot: "tree"}\nprint(world[spot])', 'tree'] },
],
luau: [
{ p: ['coins', 'nil'], f: ['--', '//', '#'], h: ['Turn 5 coins into 50.', 'local coins = 5\ncoins = coins {{+|-|*}} {{2|10}}\nprint(coins)', '50'], i: 'Scripts live inside parts and in ServerScriptService. They change numbers like these all day long.' },
{ p: ['50', '(nothing)'], f: ['..', '+', '&'], h: ['Hand over the axe.', 'local items = {"sword", "bow", "axe"}\nprint(items[{{0|1|2|3}}])', 'axe'] },
{ p: { a: 'A player steps on this part. What happens?', r: 'It prints LeftFoot touched me', w: ['Nothing, until they click it', 'The script stops with an error'] }, f: ['3', '2', '4'], h: ['Count down 10, 5, 0, then boom.', 'for i = 10, {{1|0|5}}, {{1|-5|-10}} do\n    print(i)\nend\nprint("boom")', '10\n5\n0\nboom'], i: 'The third number is the step, and it can go down. In a real game you would put `task.wait(1)` inside, so there is a pause each time.' },
{ p: { a: 'Zoe\'s phone fires the remote. Who prints the message?', r: 'The server', w: ['Zoe\'s phone', 'Every other player'] }, f: ['GetPlayers()', 'GetAll()', 'Everyone()', 'Which piece gives you a list of the players?'], h: ['Saving failed. Make it work, so it prints saved and true.', 'local ok = pcall(function()\n    {{error("oops")|print("saved")}}\nend)\nprint(ok)', 'saved\ntrue'] },
{ p: { a: 'A cheater sends a fake price of 0. What happens?', r: 'Nothing. The server uses its own price', w: ['They get the sword for free', 'The game crashes'] }, f: ['__index', '__add', 'speed'], h: ['The counter remembers n. Make the second call give 11.', 'local function counter()\n    local n = {{0|7}}\n    return function()\n        n = n + {{1|2}}\n        return n\n    end\nend\nlocal a = counter()\na()\nprint(a())', '11'] },
],
java: [
{ p: ['hearts', '"20"'], f: ['int', 'String', 'number'], h: ['Give mob the right type, so it prints creeper.', '{{int|boolean|String}} mob = "creeper";\nSystem.out.println(mob);', 'creeper'] },
{ p: ['4\nSTEVE', '5\nSteve'], f: ['2.0', '2', '0'], h: ['Spawn zombies 1, 2 and 3.', 'for (int i = {{0|1}}; i < {{2|3|4}}; i++) {\n    System.out.println("zombie " + i);\n}', 'zombie 1\nzombie 2\nzombie 3'] },
{ p: ['true\ntrue', 'false\nfalse'], f: ['new', 'make', 'void'], h: ['It goes past the end of the array. Make it print 14.', 'int[] drops = {5, 6, 7};\nSystem.out.println(drops[{{drops.length|drops.length - 1|0}}] {{+|*}} 2);', '14'] },
{ p: { a: 'What does @Override do for your sword?', r: 'It replaces the hasGlint that Item came with', w: ['It deletes the Item class', 'It makes the sword stronger'] }, f: ['remove(0)', 'remove(1)', 'add("c")'], h: ['It crashes on null. Make it print the length of Alex, which is 4.', 'String name = {{null|"Alex"}};\nif (name {{==|!=}} null) {\n    System.out.println(name.length());\n} else {\n    System.out.println("no name");\n}', '4'] },
{ p: { a: 'When does this message print?', r: 'Once, when the game starts', w: ['Many times a second', 'Each time a player joins'] }, f: ['"HEAD"', '"MIDDLE"', '"LATER"', 'You want your code to run at the very start of jump. Which piece goes here?'], h: ['Make it print 81.', 'Function<Integer, Integer> f = x -> x {{+ x|* x|- 1}};\nSystem.out.println(f.apply({{4|9}}));', '81'] },
],
gd: [
{ p: ['health', 'null'], f: ['func', 'def', 'function'], h: ['It should print only once, when the level begins.', 'func {{_process(delta)|_ready()|_exit_tree()}}:\n    print("Level started")', 'Level started', { '_process(delta)': 'Level started\nLevel started\nLevel started...', '_ready()': 'Level started', '_exit_tree()': '(nothing, until the node is removed)' }] },
{ p: { a: 'What does this node do?', r: 'It keeps spinning', w: ['It turns once, then stops', 'It slides to the right'] }, f: ['extends', 'import', 'class', 'Which word gives this script the abilities of a CharacterBody2D?'], h: ['Get speed to show up in the Inspector.', '{{var|@export var|const}} speed = 200', '(speed is in the Inspector)', { var: '(hidden from the Inspector)', '@export var': '(speed is in the Inspector)', const: '(hidden, and it can never change)' }] },
{ p: { a: 'One computer runs at 30 frames a second, another at 144. Which one moves further in a second?', r: 'They move equally far', w: ['The 144 one', 'The 30 one'] }, f: ['connect', 'listen', 'join'], h: ['Nibble picks up a coin. Make it gone for good.', 'func _on_body_entered(body):\n    print("coin!")\n    {{hide()|queue_free()|stop()}}', '(coin! and it is gone for good)', { 'hide()': '(coin! but it is only invisible, so he can pick it up again)', 'queue_free()': '(coin! and it is gone for good)', 'stop()': '(an error: this node has no stop)' }] },
{ p: { a: 'The player walks into a wall. What happens?', r: 'They stop at the wall', w: ['They walk through it', 'The game crashes'] }, f: ['await', 'sleep', 'pause'], h: ['The coin exists, but nobody can see it. Put it in the game.', 'func drop():\n    var coin = COIN.instantiate()\n    {{print(coin)|add_child(coin)|coin.queue_free()}}', '(a coin drops into the level)', { 'print(coin)': '(some text in the Output, but no coin)', 'add_child(coin)': '(a coin drops into the level)', 'coin.queue_free()': '(the coin is deleted before anyone sees it)' }] },
{ p: { a: 'You change to a new scene. What happens to Game.score?', r: 'It is kept', w: ['It goes back to 0', 'It is deleted'] }, f: ['instantiate()', 'open()', 'spawn()', 'Which piece makes a copy of the enemy scene?'], h: ['Adding to b also changes a. Keep a at 2 items.', 'var a = [1, 2]\nvar b = {{a|a.duplicate()}}\nb.append(3)\nprint(a.size())', '2', { a: '3', 'a.duplicate()': '2' }] },
],
html: [
{ p: { a: 'Which line will be bigger on the page?', r: 'My game', w: ['It has dragons.', 'They are the same size'] }, f: ['<li>', '<item>', '<ul>', 'Which tag makes one item in the list?'], h: ['Turn Play into something you can click.', '<{{p|h1|button}}>Play</{{=0}}>', ['button'], '<{{=0}} style="margin:0">Play</{{=0}}>'], i: 'The tag decides what something is. The same word can be a paragraph, a heading or a button.' },
{ p: { a: 'What will this do to the paragraph?', r: 'The words turn red and get bigger', w: ['The background turns red', 'The words disappear'] }, f: ['.gold', '#gold', 'gold', 'Two paragraphs have class="gold". Which one picks them?'], h: ['Give the box the most room inside, and the thinnest border.', '.box {\n  padding: {{2px|20px|50px}};\n  border: {{14px|6px|1px}} solid;\n}', ['50px', '1px'], '<style>.b{padding:{{=0}};border:{{=1}} solid #2f55e0;background:#c9f2dc;display:inline-block;transition:all .3s}span{background:#fff}</style><div class="b"><span>content</span></div>'] },
{ p: { a: 'How will the three boxes sit?', r: 'Side by side', w: ['In a column', 'All in one spot'] }, f: ['border-box', 'content-box', 'full-box', 'Which one keeps the box 120px wide, with the padding included?'], h: ['Make the heading 4 times the size of normal text.', 'h2 { font-size: {{1rem|2rem|4rem}}; }', ['4rem'], '<style>h2{font-size:calc({{=0}}*.999);margin:0;line-height:1.1}</style><h2>City</h2><p style="margin:0">normal text</p>'] },
{ p: { a: 'A paragraph has the id tip and the class note. What colour is it?', r: 'Red', w: ['Green', 'Blue'] }, f: ['max-width', 'min-width', 'width-max', 'Which one means "this wide or less"?'], h: ['Put the boxes side by side, with the left one twice as wide.', '.grid {\n  display: {{block|grid}};\n  grid-template-columns: {{1fr 1fr|1fr 2fr|2fr 1fr}};\n}', ['grid', '2fr 1fr'], '<style>.g{display:{{=0}};grid-template-columns:{{=1}};gap:8px}i{display:block;background:#bd4a08;color:#fff;padding:12px;border-radius:8px;font-style:normal;text-align:center}i+i{background:#0a7871}</style><div class="g"><i>left</i><i>right</i></div>'] },
{ p: { a: 'Where does the badge go?', r: 'In the top right corner of the card', w: ['In the top right corner of the whole page', 'Under the card'] }, f: ['32px', '4vw', '16px', 'The heading must never get bigger than 32px. Which size goes last?'], h: ['Paint items 1, 3 and 5 gold.', 'li:nth-child({{2n|2n + 1|3n}}) {\n  background: gold;\n}', ['2n + 1'], '<style>ul{padding:0;margin:0;list-style:none;width:150px}li{padding:3px 10px}li:nth-child({{=0}}){background:gold;color:#000}</style><ul><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li></ul>'] },
],
js: [
{ p: ['Zoe 0', 'name score'], f: ['console.log', 'print', 'echo'], h: ['It joins them as text. Make it add up to 8.', 'console.log({{"5" + 3|"5" + "3"|Number("5") + 3}});', '8'] },
{ p: ['true\ntrue', 'false\nfalse'], f: ['return', 'give', 'console'], h: ['Make it say Hi Zoe.', 'const n = "Zoe";\nconsole.log({{"Hi ${n}"|"Hi n"|`Hi ${n}`}});', 'Hi Zoe'] },
{ p: { a: 'What changes on the page?', r: 'The heading now says Game over', w: ['A second heading appears', 'The page goes blank'] }, f: ['play', 'play()', '"play"', 'You want play to run when the button is clicked, not before. What do you hand over?', 'button.addEventListener("click", play);', 'playing'], h: ['Make it print 100!200!300', 'console.log([1, 2, 3].map(x => x {{+ 1|* 2|* 100}}).join("{{-|, |!}}"));', '100!200!300'] },
{ p: ['1 5 10\n1 5 10', '10 5 1\n1 5 10'], f: ['...p', 'p.all', '*p'], h: ['The timer always goes last. Make it print A, B, C.', 'console.log("A");\nsetTimeout(() => console.log("{{B|C}}"), 0);\nconsole.log("{{C|B}}");', 'A\nB\nC'] },
{ p: { a: 'What does the first await do?', r: 'It waits for the reply before going on', w: ['It loads the file twice', 'It skips that line'] }, f: ['.then', '.wait', '.after'], h: ['Make it print 60.', 'const total = [1, 2, 3].reduce((sum, n) => sum {{+|*}} n, {{1|0|10}});\nconsole.log(total);', '60'] },
],
bugs: [
{ p: ['0', 'scroe'], f: [':', ';', '?', 0, 'x = 7\nif x > 5:\n    print("big")', 'big'], h: ['"done" should print only once, at the end.', 'for i in range(2):\n    print(i)\n{{    |}}print("done")', '0\n1\ndone'] },
{ p: ['121', '12 1'], f: ['- 1', '+ 1', '* 1'], h: ['Make it count from 1 to 5.', 'for i in range({{0|1}}, {{4|5|6}}):\n    print(i, end=" ")', '1 2 3 4 5'] },
{ p: ['3\n2\n1\n0', '3\n3\n3 and it never stops'], f: ['+=', '=', '-='], h: ['It gives up after one number. Move the return, so it prints 6.', 'def total(nums):\n    t = 0\n    for n in nums:\n        t += n\n{{        |    }}return t\n\nprint(total([1, 2, 3]))', '6'], i: 'Look where the `return` sits. If it is inside the loop, the function leaves on the very first turn.' },
{ p: ['pass', 'ace\npass'], f: ['total += n', 'total = n', 'total = 0'], h: ['The list turned into None. Get it back.', 'nums = [1, 2]\n{{nums = nums.append(3)|nums.append(3)}}\nprint(nums)', '[1, 2, 3]'] },
{ p: ['An error', '0\n10'], f: ['ValueError', 'IndexError', 'NameError'], h: ['The empty list crashes it. Fix the check, and make the second average 9.0.', 'def average(nums):\n    if {{nums|not nums}}:\n        return 0\n    return sum(nums) / len(nums)\n\nprint(average([]))\nprint(average([{{4, 6|9, 9}}]))', '0\n9.0'], i: 'Pros always test with nothing in the list. Ask "is it empty?" before you divide.' },
],
algo: [
{ p: ['4', '2'], f: ['==', '!=', '='], h: ['The last one on is the first one off. Make it print CA.', 'stack = []\nstack.append("{{A|B|C}}")\nstack.append("{{B|A|C}}")\nprint(stack.pop() + stack.pop())', 'CA'] },
{ p: ['500', '1000'], f: ['pop(0)', 'pop()', 'pop(1)'], h: ['Make it print 100.', 'best = {"Zoe": 90, "Sam": 75}\nprint(best["{{Zoe|Sam}}"] {{-|+}} {{15|25}})', '100'] },
{ p: ['1', '25'], f: ['range(n)', 'range(1)', 'range(0)'], h: ['It sorts the wrong way round. Make it print [1, 2, 3].', 'a = [3, 1, 2]\nfor i in range(2):\n    if a[i] {{<|>}} a[i + 1]:\n        a[i], a[i + 1] = a[i + 1], a[i]\nprint(a)', '[1, 2, 3]'] },
{ p: ['32', '64'], f: ['pop(0)', 'pop()', 'clear()'], h: ['Find the number that makes fib give 21.', 'memo = {}\ndef fib(n):\n    if n < 2:\n        return n\n    if n not in memo:\n        memo[n] = fib(n - 1) + fib(n - 2)\n    return memo[n]\n\nprint(fib({{6|7|8|9}}))', '21'] },
{ p: ['3 and 7', '8 and 2'], f: ['j * 2', 'j + 1', 'j + 2'], h: ['Find two numbers whose biggest shared divider is 10.', 'a, b = {{48|30|35}}, {{18|20|14}}\nwhile b != 0:\n    a, b = b, a % b\nprint(a)', '10'] },
],
};
/* A hack as pieces: text and slots. {{=0}} repeats what is in slot 0. */
const slots = code => { const out = []; let i = 0; for (const m of code.matchAll(/\{\{(=\d|[^]*?)\}\}/g)) { out.push(code.slice(i, m.index)); out.push(/^=\d$/.test(m[1]) ? { same: +m[1][1] } : { pick: m[1].split('|') }); i = m.index + m[0].length; } out.push(code.slice(i)); return out; };
const fillSlots = (code, at) => { let n = 0; const S = slots(code), list = S.filter(x => x.pick); return S.map(x => (typeof x === 'string' ? x : x.pick ? x.pick[at[n++]] : list.length ? list[x.same].pick[at[x.same]] : at[x.same])).join(''); };
if (typeof module !== 'undefined') module.exports = { MISSIONS, slots, fillSlots };
