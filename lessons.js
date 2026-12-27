/* Study lessons. Each subject has five, and lesson n covers levels 2n-1 and 2n.
   A lesson is [title, cards]. A card is [heading, text, code, what it shows].
   For HTML, the last part is { html } and gets drawn as a real little page. */
const LESSONS = {
vars: [
['Storing things', [
  ['A variable is a labelled box', 'You put a value in with `=`. The name goes on the left and the value goes on the right.', 'score = 10\nprint(score)', '10'],
  ['You can change what is inside', 'Python runs from top to bottom. A new `=` replaces the old value.', 'score = 10\nscore = score + 5\nprint(score)', '15'],
  ['Values have types', 'Whole numbers are ints, decimals are floats, text in quotes is a string, and `True` or `False` is a boolean.', 'print(type(42))\nprint(type("42"))\nprint(type(4.2))', "<class 'int'>\n<class 'str'>\n<class 'float'>"]]],
['Text and maths', [
  ['Plus does two jobs', 'With numbers, `+` adds. With text, it glues the pieces together.', 'print(5 + 5)\nprint("5" + "5")', '10\n55'],
  ['What is left over', '`%` divides and gives you the remainder. 17 sweets shared by 5 people leaves 2.', 'print(17 % 5)\nprint(20 % 5)', '2\n0'],
  ['Picking a name', 'Names can use letters, digits and `_`. They can\'t start with a digit or have spaces.', 'player_1 = "Zoe"\nbestScore = 90\nprint(player_1, bestScore)', 'Zoe 90']]],
['Changing types', [
  ['Text into numbers', '`int()` turns text like "7" into the number 7, so you can do maths with it. `str()` goes the other way.', 'print(int("7") + 3)\nprint(str(7) + "3")', '10\n73'],
  ['Two kinds of dividing', '`/` always gives a decimal. `//` divides and rounds down to a whole number.', 'print(7 / 2)\nprint(7 // 2)', '3.5\n3'],
  ['input() gives text', 'Whatever a person types arrives as a string, even if it looks like a number. Wrap it in `int()` to count with it.', 'typed = "12"   # what input() gives you\nage = int(typed)\nprint(age + 1)', '13']]],
['Building and cutting text', [
  ['f-strings', 'Put an `f` before the quotes, and anything inside `{ }` is worked out and dropped in.', 'coins = 6\nprint(f"You have {coins * 2} coins")', 'You have 12 coins'],
  ['Slices', '`word[1:4]` takes positions 1, 2 and 3. Counting starts at 0 and the end is left out.', 'word = "planet"\nprint(word[1:4])\nprint(word[::-1])', 'lan\ntenalp'],
  ['Two names, one list', '`b = a` doesn\'t copy a list. Both names point to the same one, so a change shows up in both.', 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)', '[1, 2, 3]']]],
['Traps the pros know', [
  ['Inside stays inside', 'A variable made in a function is local. It doesn\'t touch one outside with the same name.', 'x = 5\ndef change():\n    x = 9\nchange()\nprint(x)', '5'],
  ['Decimals are slightly off', 'Computers store decimals in binary, so tiny errors creep in. Don\'t compare them with `==`.', 'print(0.1 + 0.2)\nprint(round(0.1 + 0.2, 2) == 0.3)', '0.30000000000000004\nTrue'],
  ['Swapping in one line', 'The whole right side is worked out first, using the old values. Then the names are filled in.', 'a, b = 1, 2\na, b = b, a + b\nprint(a, b)', '2 3']]],
],
logic: [
['Asking questions', [
  ['Comparing', '`==` asks "are these equal?" and gives back True or False. `!=` means not equal.', 'print(3 == 3)\nprint(3 != 3)\nprint(5 >= 9)', 'True\nFalse\nFalse'],
  ['if', 'The indented lines run only when the condition is true. Don\'t forget the colon.', 'age = 15\nif age > 12:\n    print("teen")', 'teen'],
  ['else', '`else` catches every other case.', 'raining = False\nif raining:\n    print("umbrella")\nelse:\n    print("sunglasses")', 'sunglasses']]],
['Choosing between many', [
  ['elif chains', 'Python checks from the top and runs only the first branch that is true.', 'hp = 50\nif hp > 70:\n    print("strong")\nelif hp > 30:\n    print("hurt")\nelse:\n    print("down")', 'hurt'],
  ['and, or', '`and` needs both sides to be true. `or` needs just one.', 'print(5 > 3 and 2 > 4)\nprint(5 > 3 or 2 > 4)', 'False\nTrue'],
  ['not', '`not` flips True to False and False to True.', 'game_over = False\nif not game_over:\n    print("keep playing")', 'keep playing']]],
['Ranges and remainders', [
  ['Between two numbers', 'Use `and` to check both ends. `>=` and `<=` include the ends.', 'n = 10\nprint(n >= 1 and n <= 10)\nprint(1 <= n <= 10)', 'True\nTrue'],
  ['Even or odd', 'An even number leaves nothing over when you divide it by 2.', 'n = 7\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")', 'odd'],
  ['Two ifs are not a chain', 'Separate ifs are all checked. With `elif`, checking stops at the first match.', 'x = 10\nif x > 5:\n    print("A")\nif x > 8:\n    print("B")', 'A\nB']]],
['True-ish and false-ish', [
  ['Empty means false', '0, "", [] and None count as false. Nearly everything else counts as true.', 'name = ""\nif name:\n    print("hi " + name)\nelse:\n    print("no name")', 'no name'],
  ['Stopping early', '`or` stops at the first true value, and `and` stops at the first false one. The rest never runs.', 'print(True or 1 / 0)', 'True'],
  ['One-line if', 'You can pick between two values in a single line.', 'x = 7\nprint("odd" if x % 2 else "even")', 'odd']]],
['Logic like a pro', [
  ['Flipping a whole condition', 'To flip `a and b`, flip each part and swap `and` for `or`. This is De Morgan\'s law.', 'a, b = True, False\nprint(not (a and b))\nprint(not a or not b)', 'True\nTrue'],
  ['or can give a value', '`or` hands back one of the two values, so it is handy for setting a fallback.', 'name = ""\nprint(name or "Guest")', 'Guest'],
  ['Who goes first', 'The order is `not`, then `and`, then `or`. Use brackets if there is any doubt.', 'print(True or False and False)\nprint((True or False) and False)', 'True\nFalse']]],
],
loops: [
['Doing it again', [
  ['for', 'A `for` loop runs its block once for each item. `range(3)` gives three turns.', 'for i in range(3):\n    print("jump")', 'jump\njump\njump'],
  ['Counting from 0', '`range(4)` gives 0, 1, 2, 3. It stops before 4.', 'for i in range(4):\n    print(i)', '0\n1\n2\n3'],
  ['while', 'A `while` loop keeps going as long as its condition is true.', 'fuel = 2\nwhile fuel > 0:\n    print("go")\n    fuel = fuel - 1', 'go\ngo']]],
['Totals and stopping', [
  ['Start and end', '`range(2, 5)` starts at 2 and stops before 5.', 'for i in range(2, 5):\n    print(i)', '2\n3\n4'],
  ['Adding things up', 'Start at 0 and add each item. You will use this pattern all the time.', 'total = 0\nfor n in [2, 4, 6]:\n    total += n\nprint(total)', '12'],
  ['break', '`break` leaves the loop straight away.', 'for n in [3, 8, 5]:\n    if n > 6:\n        break\n    print(n)', '3']]],
['Steps and loops in loops', [
  ['continue', '`continue` skips the rest of this turn and moves on to the next.', 'for i in range(5):\n    if i == 2:\n        continue\n    print(i, end=" ")', '0 1 3 4'],
  ['Counting by steps', 'The third number in `range` is the step. It can go backwards.', 'for i in range(10, 0, -3):\n    print(i, end=" ")', '10 7 4 1'],
  ['Nested loops', 'The inner loop runs from start to finish on every outer turn, so 2 times 3 is 6.', 'for row in range(2):\n    for col in range(3):\n        print(row, col)', '0 0\n0 1\n0 2\n1 0\n1 1\n1 2']]],
['Handy loop tools', [
  ['enumerate', 'It gives you the position and the item together.', 'for i, c in enumerate("abc"):\n    print(i, c)', '0 a\n1 b\n2 c'],
  ['zip', 'It walks through two lists side by side and stops at the shorter one.', 'names = ["Zoe", "Sam"]\nscores = [9, 7, 5]\nfor n, s in zip(names, scores):\n    print(n, s)', 'Zoe 9\nSam 7'],
  ['A loop can have an else', 'It runs only if the loop finished without a `break`.', 'for n in [1, 3, 5]:\n    if n % 2 == 0:\n        break\nelse:\n    print("no evens")', 'no evens']]],
['Loops under the hood', [
  ['Don\'t remove while looping', 'Removing an item shifts the rest, so the loop skips one. Loop over a copy, like `nums[:]`.', 'nums = [1, 2, 2, 3]\nfor n in nums[:]:\n    if n == 2:\n        nums.remove(n)\nprint(nums)', '[1, 3]'],
  ['When the inside grows', 'Here the inner loop runs 0, 1, 2, then 3 times. That adds up to 6.', 'count = 0\nfor i in range(4):\n    for j in range(i):\n        count += 1\nprint(count)', '6'],
  ['Generators run once', 'A generator makes its values one at a time. Once it is used up, it is empty.', 'g = (n * n for n in range(4))\nprint(sum(g))\nprint(sum(g))', '14\n0']]],
],
funcs: [
['Making your own commands', [
  ['def', '`def` gives a name to some code. Nothing runs until you call it with brackets.', 'def greet():\n    print("hi")\n\ngreet()\ngreet()', 'hi\nhi'],
  ['Giving it information', 'Names in the brackets are parameters. The value you pass in lands in them.', 'def greet(name):\n    print("hi " + name)\n\ngreet("Zoe")', 'hi Zoe'],
  ['Why bother?', 'You write the code once and use it anywhere. If you need to fix it, you fix it in one place.', 'def heal(hp):\n    print(hp + 10)\n\nheal(20)\nheal(55)', '30\n65']]],
['Getting answers back', [
  ['return', '`return` hands a value back, so you can store it or use it in more maths.', 'def double(n):\n    return n * 2\n\nx = double(4)\nprint(x + 1)', '9'],
  ['More than one input', 'Separate parameters with commas. The order matters.', 'def area(w, h):\n    return w * h\n\nprint(area(3, 4))', '12'],
  ['Default values', 'A default is used when you leave that argument out.', 'def greet(name="friend"):\n    return "Hi " + name\n\nprint(greet())\nprint(greet("Sam"))', 'Hi friend\nHi Sam']]],
['How return behaves', [
  ['return ends the function', 'Any lines after a `return` that runs are skipped.', 'def check(n):\n    if n < 0:\n        return "too low"\n    return "fine"\n\nprint(check(-1))', 'too low'],
  ['No return gives None', 'A function that doesn\'t return anything gives back `None`.', 'def f():\n    x = 1\n\nprint(f())', 'None'],
  ['Named arguments', 'If you name them, the order doesn\'t matter.', 'def power(base, exp):\n    return base ** exp\n\nprint(power(exp=2, base=5))', '25']]],
['Functions that call themselves', [
  ['Recursion', 'A function can call itself. It needs a base case, which is where it stops.', 'def count(n):\n    if n == 0:\n        return 0\n    return 1 + count(n - 1)\n\nprint(count(3))', '3'],
  ['Any number of inputs', 'A `*` packs all the arguments into one tuple.', 'def total(*nums):\n    return sum(nums)\n\nprint(total(1, 2, 3))', '6'],
  ['lambda', 'A lambda is a tiny function with no name, good for passing to another function.', 'print(list(map(lambda x: x + 1, [1, 2, 3])))', '[2, 3, 4]']]],
['Functions as values', [
  ['Closures', 'An inner function remembers the values around it, even after the outer one has finished.', 'def make(n):\n    def inner(x):\n        return x * n\n    return inner\n\ntriple = make(3)\nprint(triple(5))', '15'],
  ['Decorators', 'A decorator takes a function and gives back a wrapped version. `@loud` puts it on.', 'def loud(f):\n    def wrapper():\n        return f().upper()\n    return wrapper\n\n@loud\ndef hi():\n    return "hey"\n\nprint(hi())', 'HEY'],
  ['yield', '`yield` pauses a function and gives out one value at a time. `next()` carries on from there.', 'def g():\n    yield 1\n    yield 2\n\nit = g()\nprint(next(it))\nprint(next(it))', '1\n2']]],
],
lists: [
['Many things, one name', [
  ['Lists', 'Square brackets hold several values in order, with commas between them.', 'pets = ["cat", "dog", "fish"]\nprint(pets)', "['cat', 'dog', 'fish']"],
  ['Positions start at 0', 'The first item is at position 0, the second at 1. The position is called an index.', 'colors = ["red", "blue", "green"]\nprint(colors[0])\nprint(colors[1])', 'red\nblue'],
  ['Adding items', '`append` puts one new item at the end.', 'bag = ["map"]\nbag.append("rope")\nprint(bag)', "['map', 'rope']"]]],
['Counting and looking up', [
  ['len', '`len` tells you how many items there are.', 'nums = [4, 5, 6]\nprint(len(nums))', '3'],
  ['The end of the list', '`-1` is the last item and `-2` is the one before it.', 'nums = [4, 5, 6]\nprint(nums[-1])', '6'],
  ['Dictionaries', 'A dictionary stores pairs. You look up a value by its key, not by its position.', 'coins = {"Sam": 12, "Mia": 30}\nprint(coins["Mia"])', '30']]],
['Sorting and slicing', [
  ['sort', '`sort()` puts the list itself in order. It doesn\'t give you a new list.', 'nums = [3, 1, 2]\nnums.sort()\nprint(nums)', '[1, 2, 3]'],
  ['Slices', '`nums[1:3]` takes positions 1 and 2. The end is left out.', 'nums = [10, 20, 30, 40]\nprint(nums[1:3])', '[20, 30]'],
  ['Safe lookups', 'A missing key crashes with `[ ]`. `.get()` gives a fallback value instead.', 'coins = {"Sam": 12}\nprint(coins.get("Max", 0))', '0']]],
['Lists in one line', [
  ['Comprehensions', 'Build a new list in one line: what to keep, where from, and which ones.', 'print([n * 2 for n in [1, 2, 3] if n > 1])', '[4, 6]'],
  ['Sets', 'A set holds each value only once.', 'nums = [1, 1, 2, 3, 3]\nprint(len(set(nums)))', '3'],
  ['Making a real copy', 'A slice of everything, `x[:]`, gives a new list. Changing it leaves the old one alone.', 'x = [1, 2, 3]\ny = x[:]\ny.append(4)\nprint(x)\nprint(y)', '[1, 2, 3]\n[1, 2, 3, 4]']]],
['Deep list magic', [
  ['Rows that are secretly the same', '`* 2` on a list of lists repeats the same row. Build each row by itself.', 'grid = [[0] * 2 for _ in range(2)]\ngrid[0][0] = 5\nprint(grid)', '[[5, 0], [0, 0]]'],
  ['Sorting your way', '`key` says what to sort by. Here it is the length of each word.', 'words = ["pear", "fig", "apple"]\nprint(sorted(words, key=len))', "['fig', 'pear', 'apple']"],
  ['What can be a key', 'Dictionary keys must not be able to change, so tuples work and lists don\'t.', 'map = {(0, 1): "tree"}\nprint(map[(0, 1)])', 'tree']]],
],
luau: [
['Your first Roblox script', [
  ['local makes a variable', 'Write `local` the first time you use a name.', 'local coins = 5\nprint(coins)', '5'],
  ['Comments', 'Anything after `--` is a note for people. Luau skips it.', '-- give a bonus\nlocal coins = 5 + 10\nprint(coins)', '15'],
  ['Where scripts go', 'Server scripts go in ServerScriptService. A Script inside a part can reach that part with `script.Parent`.', 'local part = script.Parent\npart.Transparency = 0.5\npart.Anchored = true', '(the part turns see-through)']]],
['Blocks end with end', [
  ['if ... then ... end', 'The condition sits between `if` and `then`. The block closes with `end`.', 'local hp = 50\nif hp < 100 then\n    print("hurt")\nend', 'hurt'],
  ['Joining text', 'Two dots join text together. `+` is only for numbers.', 'local level = 5\nprint("Level " .. level)', 'Level 5'],
  ['Tables start at 1', 'Curly brackets make a list. Unlike most languages, the first item is number 1.', 'local items = {"sword", "bow"}\nprint(items[1])\nprint(#items)', 'sword\n2']]],
['Making things happen', [
  ['Events', 'Things like touching a part fire an event. `Connect` picks the function to run.', 'local part = script.Parent\npart.Touched:Connect(function(hit)\n    print(hit.Name .. " touched me")\nend)', 'LeftFoot touched me'],
  ['Counting loops', '`for i = 1, 3 do` includes the 3. A third number sets the step.', 'for i = 1, 3 do\n    print(i)\nend', '1\n2\n3'],
  ['Not equal, and waiting', 'Not equal is `~=`. To pause a script, use `task.wait(seconds)`.', 'local team = "red"\nif team ~= "blue" then\n    print("wrong door")\nend', 'wrong door']]],
['Server and players', [
  ['Two sides', 'The server runs the real game. Each player\'s device is a client. RemoteEvents carry messages between them.', '-- in a LocalScript\nremote:FireServer("jump")\n\n-- in a server Script\nremote.OnServerEvent:Connect(function(player, action)\n    print(player.Name, action)\nend)', 'Zoe jump'],
  ['Getting every player', 'Ask the Players service, then loop over the list.', 'local Players = game:GetService("Players")\nfor _, player in Players:GetPlayers() do\n    print(player.Name)\nend', 'Zoe\nSam'],
  ['pcall catches errors', 'It runs a function and tells you if it worked, so one error doesn\'t stop your script.', 'local ok = pcall(function()\n    error("oops")\nend)\nprint(ok)', 'false']]],
['Building like a pro', [
  ['Never trust the client', 'Cheaters can send anything. The server must look up prices and check coins itself.', 'local PRICES = {sword = 50}\n\nbuy.OnServerEvent:Connect(function(player, item)\n    local price = PRICES[item]\n    if price and getCoins(player) >= price then\n        giveItem(player, item)\n    end\nend)', '(the server decides)'],
  ['Shared behaviour', '`__index` tells a table where to look when it doesn\'t have a key. Classes work this way.', 'local base = {speed = 16}\nlocal player = setmetatable({}, {__index = base})\nprint(player.speed)', '16'],
  ['Functions that remember', 'The inner function keeps its own `n` between calls.', 'local function counter()\n    local n = 0\n    return function()\n        n = n + 1\n        return n\n    end\nend\nlocal a = counter()\na()\nprint(a())', '2']]],
],
java: [
['Java basics', [
  ['Say the type', 'Java wants to know the type of every variable. `int` is a whole number.', 'int hearts = 20;\nSystem.out.println(hearts);', '20'],
  ['Semicolons', 'Every statement ends with `;`. Forgetting one is the most common error of all.', 'int a = 2;\nint b = 3;\nSystem.out.println(a + b);', '5'],
  ['Common types', '`int` for whole numbers, `double` for decimals, `boolean` for true or false, `String` for text.', 'double speed = 1.6;\nboolean onFire = true;\nString mob = "creeper";\nSystem.out.println(mob + " " + onFire);', 'creeper true']]],
['Text, division and loops', [
  ['Strings have methods', 'A method is a function that belongs to something. Use a dot to call it.', 'String name = "Steve";\nSystem.out.println(name.length());\nSystem.out.println(name.toUpperCase());', '5\nSTEVE'],
  ['int division cuts', 'Dividing two ints throws away the decimal part. Use a `double` to keep it.', 'System.out.println(7 / 2);\nSystem.out.println(7 / 2.0);', '3\n3.5'],
  ['The for loop', 'It has three parts: the start, the check, and the change after each turn.', 'for (int i = 0; i < 3; i++) {\n    System.out.println("zombie " + i);\n}', 'zombie 0\nzombie 1\nzombie 2']]],
['Objects and classes', [
  ['Comparing text', 'Use `.equals()` for Strings. `==` asks whether they are the very same object.', 'String a = new String("hi");\nString b = new String("hi");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));', 'false\ntrue'],
  ['new builds an object', 'A class is a plan and an object is the thing you build from it.', 'StringBuilder sb = new StringBuilder();\nsb.append("dia");\nsb.append("mond");\nSystem.out.println(sb.toString());', 'diamond'],
  ['Arrays', 'An array has a fixed size. The last index is `length - 1`.', 'int[] drops = {5, 6, 7};\nSystem.out.println(drops[0]);\nSystem.out.println(drops[drops.length - 1]);', '5\n7']]],
['Building on other classes', [
  ['extends and @Override', 'Your class gets everything the parent has. `@Override` marks a method that you replace.', 'public class RubySword extends Item {\n    @Override\n    public boolean hasGlint(ItemStack stack) {\n        return true;\n    }\n}', '(your sword now shines)'],
  ['Lists that grow', 'An `ArrayList` can change size. Removing an item moves the others up.', 'List<String> list = new ArrayList<>();\nlist.add("a");\nlist.add("b");\nlist.remove(0);\nSystem.out.println(list.get(0));', 'b'],
  ['static and null', '`static` things belong to the class, like `Items.DIAMOND`. `null` means "no object", and using it crashes.', 'String name = null;\nif (name != null) {\n    System.out.println(name.length());\n} else {\n    System.out.println("no name");\n}', 'no name']]],
['How mods work', [
  ['The entry point', 'Fabric calls `onInitialize()` once when the game starts. Register your items and blocks there.', 'public class MyMod implements ModInitializer {\n    @Override\n    public void onInitialize() {\n        System.out.println("My mod is loading");\n    }\n}', 'My mod is loading'],
  ['Mixins', 'A Mixin adds your code into one of Minecraft\'s own classes. Use an event instead when there is one.', '@Mixin(PlayerEntity.class)\npublic class PlayerMixin {\n    @Inject(method = "jump", at = @At("HEAD"))\n    private void onJump(CallbackInfo ci) {\n        System.out.println("boing");\n    }\n}', 'boing'],
  ['Functions in variables', 'A lambda like `x -> x * x` can be stored and passed around. Fabric events use them a lot.', 'Function<Integer, Integer> f = x -> x * x;\nSystem.out.println(f.apply(4));', '16']]],
],
gd: [
['Your first Godot script', [
  ['var and print', '`var` makes a variable. `print()` writes to the Output panel.', 'var health = 100\nprint(health)', '100'],
  ['Functions', 'GDScript uses `func`. The body is indented, like in Python.', 'func heal(amount):\n    health += amount\n    print(health)', '110'],
  ['_ready', 'Godot calls `_ready()` once, when the node has been set up. Put your setup there.', 'func _ready():\n    print("Level started")', 'Level started']]],
['Every frame', [
  ['_process', 'It runs on every frame, often 60 times a second or more.', 'func _process(delta):\n    rotation += 2 * delta', '(the node spins)'],
  ['extends', 'The first line says what kind of node the script is for. You get all of that node\'s abilities.', 'extends CharacterBody2D\n\nfunc _ready():\n    print(velocity)', '(0.0, 0.0)'],
  ['Inspector and children', '`@export` shows a variable in the Inspector. `$Name` gets a child node.', '@export var speed = 200\n\nfunc _ready():\n    $Sprite2D.visible = true', '(speed shows up in the Inspector)']]],
['Time and signals', [
  ['delta', 'delta is the time since the last frame. Multiply by it to move at the same speed on any computer.', 'func _process(delta):\n    position.x += speed * delta', '(moves smoothly to the right)'],
  ['Signals', 'A node sends a signal when something happens. Other nodes can listen for it.', 'func _ready():\n    $Button.pressed.connect(_on_pressed)\n\nfunc _on_pressed():\n    print("clicked")', 'clicked'],
  ['Removing nodes', '`queue_free()` deletes the node safely at the end of the frame.', 'func _on_body_entered(body):\n    print("coin!")\n    queue_free()', 'coin!']]],
['Moving with physics', [
  ['Physics frames', 'Use `_physics_process` for movement with collisions. It runs at a steady rate.', 'func _physics_process(delta):\n    velocity.x = 200\n    move_and_slide()', '(walks, and stops at walls)'],
  ['Waiting', '`await` pauses only this function until a signal arrives.', 'func explode():\n    print("3, 2, 1")\n    await get_tree().create_timer(1.0).timeout\n    print("boom")', '3, 2, 1\nboom'],
  ['preload', '`preload` fetches a file early, so spawning things doesn\'t cause a hitch.', 'const COIN = preload("res://coin.tscn")\n\nfunc drop():\n    var coin = COIN.instantiate()\n    add_child(coin)', '(a coin appears)']]],
['Bigger games', [
  ['Autoloads', 'A script set as an Autoload stays loaded in every scene. It is perfect for the score.', '# game.gd, added as an Autoload called Game\nextends Node\nvar score = 0\n\n# in any other script\nGame.score += 10', '(the score survives a scene change)'],
  ['Spawning', '`instantiate()` makes a copy of a scene. It isn\'t in the game until you call `add_child()`.', 'var enemy = enemy_scene.instantiate()\nenemy.position = Vector2(100, 50)\nadd_child(enemy)', '(an enemy appears)'],
  ['Arrays are shared', 'Two names can point to the same array. `duplicate()` makes a real copy.', 'var a = [1, 2]\nvar b = a\nb.append(3)\nprint(a.size())', '3']]],
],
html: [
['What pages are made of', [
  ['Tags', 'HTML wraps content in tags. Most have an opening tag and a closing one with a `/`.', '<h1>My game</h1>\n<p>It has dragons.</p>', { html: '<h1>My game</h1><p>It has dragons.</p>' }],
  ['Lists', '`<ul>` is a bulleted list, and each item goes in an `<li>`.', '<ul>\n  <li>Sword</li>\n  <li>Shield</li>\n</ul>', { html: '<ul><li>Sword</li><li>Shield</li></ul>' }],
  ['Attributes', 'Extra details go inside the opening tag. A link needs `href` and a picture needs `src`.', '<a href="play.html">Play now</a>\n<button>Start</button>', { html: '<a href="#" onclick="return false">Play now</a> <button>Start</button>' }]]],
['Adding style', [
  ['CSS rules', 'A rule picks something, then lists what to change.', 'p {\n  color: red;\n  font-size: 24px;\n}', { html: '<style>p{color:#d22;font-size:24px;margin:0}</style><p>Hello</p>' }],
  ['Classes and ids', 'A dot picks a class, which you can use many times. A `#` picks an id, which is for one thing.', '.gold { color: goldenrod; }\n#boss { font-weight: bold; }', { html: '<style>.gold{color:#a87400}#boss{font-weight:bold}p{margin:4px 0}</style><p class="gold">class="gold"</p><p class="gold">class="gold"</p><p id="boss">id="boss"</p>' }],
  ['The box model', 'Every element is a box: content, then padding, then border, then margin around the outside.', '.box {\n  padding: 20px;\n  border: 6px solid;\n  margin: 16px;\n}', { html: '<style>.o{background:#ffd9a8;display:inline-block}.box{padding:20px;border:6px solid #2f55e0;margin:16px;background:#c9f2dc}span{background:#fff}</style><div class="o"><div class="box"><span>content</span></div></div>' }]]],
['Laying things out', [
  ['Flexbox', '`display: flex` puts the items in a row. `gap` adds space between them.', '.row {\n  display: flex;\n  gap: 12px;\n}', { html: '<style>.row{display:flex;gap:12px}i{background:#2f55e0;color:#fff;padding:14px 18px;border-radius:8px;font-style:normal}</style><div class="row"><i>1</i><i>2</i><i>3</i></div>' }],
  ['How wide is it really?', 'By default, padding and border are added on top of the width. `border-box` puts them inside.', '.a { width: 120px; padding: 20px; }\n.b { width: 120px; padding: 20px;\n     box-sizing: border-box; }', { html: '<style>div{width:120px;padding:20px;background:#c4265f;color:#fff;margin:6px 0;box-sizing:content-box}.b{box-sizing:border-box;background:#0a7871}</style><div>160 wide</div><div class="b">120 wide</div>' }],
  ['rem', '`1rem` is the page\'s base font size, usually 16px. Sizes in rem all scale together.', 'h2 { font-size: 2rem; }\np  { font-size: 1rem; }', { html: '<style>h2{font-size:32px;margin:0}p{font-size:16px;margin:4px 0}</style><h2>2rem</h2><p>1rem</p>' }]]],
['Who wins, and small screens', [
  ['Specificity', 'When rules clash, an id beats a class, and a class beats a tag.', '#tip  { color: red; }\n.note { color: green; }\np     { color: blue; }', { html: '<style>#tip{color:#d22}.note{color:green}p{color:blue;margin:4px 0}</style><p id="tip" class="note">id wins</p><p class="note">class wins</p><p>only the tag</p>' }],
  ['Media queries', 'Rules inside this block work only when the window is 600px wide or less.', '@media (max-width: 600px) {\n  .menu { flex-direction: column; }\n}', { html: '<style>.menu{display:flex;gap:8px;flex-direction:column;width:120px}i{background:#0a7871;color:#fff;padding:8px;border-radius:6px;font-style:normal}</style><div class="menu"><i>Home</i><i>Shop</i></div>' }],
  ['Grid', '`fr` shares out the free space. With `1fr 2fr`, the second column gets twice as much.', '.grid {\n  display: grid;\n  grid-template-columns: 1fr 2fr;\n}', { html: '<style>.grid{display:grid;grid-template-columns:1fr 2fr;gap:8px}i{background:#bd4a08;color:#fff;padding:14px;border-radius:8px;font-style:normal;text-align:center}</style><div class="grid"><i>1fr</i><i>2fr</i></div>' }]]],
['CSS mysteries solved', [
  ['Positioning', 'An absolute element is placed relative to its nearest parent that has a position.', '.card  { position: relative; }\n.badge { position: absolute;\n         top: 0; right: 0; }', { html: '<style>.card{position:relative;width:180px;height:80px;background:#2f55e0;border-radius:10px}.badge{position:absolute;top:0;right:0;background:#ffcf4a;color:#000;padding:4px 8px;border-radius:0 10px 0 10px}</style><div class="card"><span class="badge">New</span></div>' }],
  ['clamp', 'Give the smallest, the ideal and the largest size. The ideal one is used if it fits between the others.', 'h1 {\n  font-size: clamp(16px, 4vw, 32px);\n}', { html: '<style>h1{font-size:clamp(16px,4vw,32px);margin:0}</style><h1>I resize with the window</h1>' }],
  ['Picking every other one', '`:nth-child(2n + 1)` picks items 1, 3, 5 and so on.', 'li:nth-child(2n + 1) {\n  background: gold;\n}', { html: '<style>ul{padding:0;margin:0;list-style:none;width:160px}li{padding:4px 10px}li:nth-child(2n+1){background:gold;color:#000}</style><ul><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li></ul>' }]]],
],
js: [
['First lines of JavaScript', [
  ['let and const', '`let` makes a variable that you can change. `const` can\'t be reassigned. Start with const.', 'const name = "Zoe";\nlet score = 0;\nscore = score + 5;\nconsole.log(name, score);', 'Zoe 5'],
  ['console.log', 'It prints to the browser\'s console, where you check what your code is doing.', 'console.log(2 + 3);\nconsole.log("2" + 3);', '5\n23'],
  ['Watch the plus', 'If either side is text, `+` joins them. `Number()` turns text into a number.', 'console.log(Number("5") + 3);', '8']]],
['Comparing and functions', [
  ['Three equals signs', '`===` checks the value and the type. `==` converts types first, which can surprise you.', 'console.log(5 === "5");\nconsole.log(5 == "5");', 'false\ntrue'],
  ['Functions', 'Curly brackets hold the body, and `return` gives a value back.', 'function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));', '5'],
  ['Backtick strings', 'Inside backticks, `${ }` drops a value into the text.', 'const n = "Zoe";\nconsole.log(`Hi ${n}, 2 + 2 is ${2 + 2}`);', 'Hi Zoe, 2 + 2 is 4']]],
['Pages and arrays', [
  ['Finding things on the page', '`querySelector` takes a CSS selector and gives you the element, so you can change it.', 'const title = document.querySelector("#title");\ntitle.textContent = "Game over";', '(the heading changes)'],
  ['Listening for clicks', 'Hand over the function without brackets. The browser calls it later.', 'function play() {\n  console.log("playing");\n}\nbutton.addEventListener("click", play);', 'playing'],
  ['map and join', '`map` changes every item. An arrow function is a short way to write a function.', 'const doubled = [1, 2, 3].map(x => x * 2);\nconsole.log(doubled.join("-"));', '2-4-6']]],
['Waiting and copying', [
  ['Sorting numbers', '`sort()` compares things as text. Give it a function to sort numbers properly.', 'console.log([5, 1, 10].sort().join(" "));\nconsole.log([5, 1, 10].sort((a, b) => a - b).join(" "));', '1 10 5\n1 5 10'],
  ['Copying objects', '`...` spreads the old properties into a new object. The old one stays the same.', 'const p = { hp: 1, name: "Zoe" };\nconst q = { ...p, hp: 2 };\nconsole.log(p.hp, q.hp, q.name);', '1 2 Zoe'],
  ['Timers wait in line', 'A `setTimeout` function runs only after all the current code has finished, even with 0.', 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");', 'A\nC\nB']]],
['Async and beyond', [
  ['Promises', '`fetch` gives a promise. `await` waits for it, inside an `async` function.', 'async function load() {\n  const res = await fetch("/scores.json");\n  const scores = await res.json();\n  console.log(scores.length);\n}', '3'],
  ['Who runs first', 'Normal code first, then promise callbacks, then timers.', 'setTimeout(() => console.log("timer"), 0);\nPromise.resolve().then(() => console.log("promise"));\nconsole.log("normal");', 'normal\npromise\ntimer'],
  ['reduce', '`reduce` boils an array down to one value. The last number is where it starts.', 'const total = [1, 2, 3].reduce((sum, n) => sum + n, 10);\nconsole.log(total);', '16']]],
],
bugs: [
['Reading the red text', [
  ['Errors are clues', 'Read the last line first. It names the problem, and the line number says where to look.', 'try:\n    print(scroe)\nexcept NameError as e:\n    print(e)', "name 'scroe' is not defined"],
  ['The usual suspects', 'Check for a missing quote, a missing colon, a bracket that isn\'t closed, or a spelling mistake.', 'x = 7\nif x > 5:          # the colon!\n    print("big")   # the quotes!', 'big'],
  ['Spaces matter', 'In Python, the body of a loop or an if must be indented, and lined up.', 'for i in range(2):\n    print(i)\nprint("done")', '0\n1\ndone']]],
['Types and off-by-one', [
  ['TypeError', 'You mixed types that don\'t go together, like text plus a number. Convert one of them.', 'age = "12"\nprint(int(age) + 1)', '13'],
  ['IndexError', 'Three items have positions 0, 1 and 2. Asking for 3 goes past the end.', 'items = ["a", "b", "c"]\nprint(items[len(items) - 1])', 'c'],
  ['Off by one', '`range` stops before its end number. To reach 5, end at 6.', 'for i in range(1, 6):\n    print(i, end=" ")', '1 2 3 4 5']]],
['Loops gone wrong', [
  ['It never ends', 'Something inside a `while` loop must move it toward the end.', 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1', '3\n2\n1'],
  ['return too early', 'If `return` is inside the loop, the function leaves on the first turn. Check the indentation.', 'def total(nums):\n    t = 0\n    for n in nums:\n        t += n\n    return t\n\nprint(total([1, 2, 3]))', '6'],
  ['Print as you go', 'Can\'t see the bug? Print the variables on every turn and compare them with what you expected.', 'total = 0\nfor n in [4, 5]:\n    total += n\n    print("n is", n, "total is", total)', 'n is 4 total is 4\nn is 5 total is 9']]],
['Sneaky mistakes', [
  ['The order of checks', 'Put the strictest check first, or an easier one will grab the case.', 's = 95\nif s > 90:\n    print("ace")\nelif s > 50:\n    print("pass")', 'ace'],
  ['Reset in the wrong place', 'If you set `total = 0` inside the loop, you lose the count every turn. Put it above.', 'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)', '6'],
  ['Methods that return None', '`append` and `sort` change the list and give back None. Don\'t store what they return.', 'nums = [1, 2]\nresult = nums.append(3)\nprint(result)\nprint(nums)', 'None\n[1, 2, 3]']]],
['Hunting like a pro', [
  ['Make it happen every time', 'A bug that you can trigger is a bug that you can fix. Find the smallest example that breaks.', 'def average(nums):\n    if not nums:\n        return 0\n    return sum(nums) / len(nums)\n\nprint(average([]))\nprint(average([4, 6]))', '0\n5.0'],
  ['Never hide errors', '`except: pass` throws the clue away. Catch only what you expect, and say what happened.', 'try:\n    int("seven")\nexcept ValueError as e:\n    print("Not a number:", e)', "Not a number: invalid literal for int() with base 10: 'seven'"],
  ['Two things at once', '`counter += 1` is really read, add, write. Two threads can both read the old value, so use a lock.', 'from threading import Lock\nlock = Lock()\ncounter = 0\nwith lock:\n    counter += 1\nprint(counter)', '1']]],
],
algo: [
['Steps that solve things', [
  ['An algorithm is a recipe', 'It is a list of clear steps that solves a problem. Code is one way to write it down.', 'best = 4\nfor n in [4, 9, 2]:\n    if n > best:\n        best = n\nprint(best)', '9'],
  ['Checking one by one', 'Linear search looks at each item in turn. In the worst case, it checks them all.', 'boxes = ["", "", "prize"]\nfor i in range(len(boxes)):\n    if boxes[i] == "prize":\n        print("found it at", i)', 'found it at 2'],
  ['Stacks', 'A stack works like a pile of plates: the last one on is the first one off.', 'stack = []\nstack.append("A")\nstack.append("B")\nprint(stack.pop())', 'B']]],
['Halving and queues', [
  ['Binary search', 'If the list is sorted, check the middle and throw half away. 1000 items take about 10 checks.', 'n = 1000\nchecks = 0\nwhile n > 0:\n    n = n // 2\n    checks += 1\nprint(checks)', '10'],
  ['Queues', 'A queue works like a line at a shop: first in, first out.', 'queue = ["Zoe", "Sam"]\nqueue.append("Mia")\nprint(queue.pop(0))', 'Zoe'],
  ['Pick the right tool', 'Undo needs a stack, waiting players need a queue, and looking up by name needs a dictionary.', 'best = {"Zoe": 90, "Sam": 75}\nprint(best["Sam"])', '75']]],
['How fast is it?', [
  ['Big O', 'Big O says how the work grows. One loop over n items is O(n). One single step is O(1).', 'n = 5\nsteps = 0\nfor i in range(n):\n    steps += 1\nprint(steps)', '5'],
  ['Loops inside loops', 'A loop in a loop is O(n²). Double the items and you get four times the work.', 'n = 5\nsteps = 0\nfor i in range(n):\n    for j in range(n):\n        steps += 1\nprint(steps)', '25'],
  ['Bubble sort', 'Compare neighbours and swap them if they are the wrong way round. The biggest ends up last.', 'a = [3, 1, 2]\nfor i in range(2):\n    if a[i] > a[i + 1]:\n        a[i], a[i + 1] = a[i + 1], a[i]\nprint(a)', '[1, 2, 3]']]],
['Smarter searching', [
  ['Doubling and halving', 'If n halves on every turn, the loop is O(log n), which is very fast.', 'n = 64\nturns = 0\nwhile n > 1:\n    n = n // 2\n    turns += 1\nprint(turns)', '6'],
  ['Breadth-first search', 'BFS explores in rings, using a queue. It finds the shortest path when every step costs the same.', 'doors = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}\nqueue, seen = ["A"], []\nwhile queue:\n    room = queue.pop(0)\n    if room not in seen:\n        seen.append(room)\n        queue += doors[room]\nprint(seen)', "['A', 'B', 'C', 'D']"],
  ['Memoization', 'Save each answer the first time you work it out. Then you never work it out again.', 'memo = {}\ndef fib(n):\n    if n < 2:\n        return n\n    if n not in memo:\n        memo[n] = fib(n - 1) + fib(n - 2)\n    return memo[n]\nprint(fib(6))', '8']]],
['Expert ideas', [
  ['Trading memory for speed', 'A set remembers what you have seen, so one loop does the work of two.', 'seen = set()\nfor n in [3, 8, 7]:\n    if 10 - n in seen:\n        print(n, "and", 10 - n)\n    seen.add(n)', '7 and 3'],
  ['n log n', 'An outer loop of n with a halving loop inside is O(n log n). Good sorting is this fast.', 'n = 8\nsteps = 0\nfor i in range(n):\n    j = 1\n    while j < n:\n        j = j * 2\n        steps += 1\nprint(steps)', '24'],
  ['Euclid\'s trick', 'To find the biggest number that divides both, keep replacing the pair with (b, a % b).', 'a, b = 48, 18\nwhile b != 0:\n    a, b = b, a % b\nprint(a)', '6']]],
],
};
if (typeof module !== 'undefined') module.exports = { LESSONS };
