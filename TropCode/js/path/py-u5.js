/* Python path, unit 5: objects and bigger programs. */
(function () {
const R = String.raw;
TropPath.unit("py", {
n: 5, title: "Objects and bigger programs", blurb: "Classes, generators, testing and CSV data.",
lessons: [
{ t: "Your first class",
  body: ["A class is a blueprint for your own kind of value. `class Dog:` defines it and `Dog(\"Rex\")` makes an object from it.",
    "`__init__` runs when an object is made. `self` is that object, and `self.name = name` stores data on it."],
  ex: R`class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Dog("Rex", 3)
print(rex.name, rex.age)`,
  task: "Make a class `Book` with `title`, `pages` and `page` (the current page, starting at 0). Create `Book(\"Dune\", 412)` in `book`.",
  sol: R`class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages
        self.page = 0

book = Book("Dune", 412)`,
  hint: "`__init__(self, title, pages)` stores both and sets `self.page = 0`.",
  checks: [["book has the right data", R`b = get("book")
same(getattr(b, "title", None), "Dune", "book.title"); same(getattr(b, "pages", None), 412, "book.pages"); same(getattr(b, "page", None), 0, "book.page")`],
    ["Book works for other books", R`b = fn("Book")("Emma", 300)
same(b.title, "Emma", "title"); same(b.pages, 300, "pages")`]] },
{ t: "Methods",
  body: ["A method is a function inside a class. Its first parameter is `self`, so it can read and change that object's data.",
    "You call it with a dot: `account.deposit(20)`."],
  ex: R`class Counter:
    def __init__(self):
        self.value = 0

    def add(self, amount=1):
        self.value += amount

c = Counter()
c.add()
c.add(5)
print(c.value)`,
  task: "Give `Account` a `deposit(amount)` method and a `withdraw(amount)` method that returns False (and changes nothing) if there isn't enough, otherwise True.",
  start: R`class Account:
    def __init__(self):
        self.balance = 0
`,
  sol: R`class Account:
    def __init__(self):
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            return False
        self.balance -= amount
        return True`,
  hint: "Both methods take `self` first and work with `self.balance`.",
  checks: [["Deposits add up", R`a = fn("Account")(); a.deposit(50); a.deposit(5); same(a.balance, 55, "balance")`],
    ["Withdraw respects the balance", R`a = fn("Account")(); a.deposit(10)
same(a.withdraw(20), False, "withdraw(20)"); same(a.balance, 10, "balance after a refused withdrawal")
same(a.withdraw(4), True, "withdraw(4)"); same(a.balance, 6, "balance")`]] },
{ t: "Readable objects with __str__",
  body: ["Printing an object normally shows something like `<Dog object at 0x...>`. Define `__str__` to return a friendly text instead.",
    "`__len__` makes `len(obj)` work, and `__eq__` decides when two objects are equal."],
  ex: R`class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __str__(self):
        return f"({self.x}, {self.y})"

print(Point(2, 5))`,
  task: "Make `Playlist` with a list of songs: `add(song)`, `__len__`, and `__str__` returning like `Playlist: Waves, Lights`.",
  sol: R`class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, song):
        self.songs.append(song)

    def __len__(self):
        return len(self.songs)

    def __str__(self):
        return "Playlist: " + ", ".join(self.songs)`,
  hint: "`\", \".join(self.songs)` builds the text.",
  checks: [["len counts songs", R`p = fn("Playlist")(); p.add("a"); p.add("b"); same(len(p), 2, "len(playlist)")`],
    ["str lists the songs", R`p = fn("Playlist")(); p.add("Waves"); p.add("Lights"); same(str(p), "Playlist: Waves, Lights", "str(playlist)")`],
    ["Each playlist has its own songs", R`P_ = fn("Playlist"); a = P_(); a.add("x"); same(len(P_()), 0, "A new playlist's length")`]] },
{ t: "Lists of objects",
  body: ["Objects can be stored in lists and dictionaries like any value, which lets one class manage many others.",
    "Use generator expressions to summarise them: `sum(item.price for item in cart)`."],
  ex: R`class Item:
    def __init__(self, name, price):
        self.name, self.price = name, price

cart = [Item("tea", 3), Item("pot", 20)]
print(sum(i.price for i in cart))
print(max(cart, key=lambda i: i.price).name)`,
  task: "Make `Todo(title)` with `done = False`, then write `open_titles(todos)` returning the titles that are not done.",
  sol: R`class Todo:
    def __init__(self, title):
        self.title = title
        self.done = False

def open_titles(todos):
    return [t.title for t in todos if not t.done]`,
  hint: "A comprehension with `if not t.done`.",
  checks: [["Only unfinished titles", R`T = fn("Todo"); a, b, c = T("a"), T("b"), T("c"); b.done = True
same(fn("open_titles")([a, b, c]), ["a", "c"], "open_titles()")`], ["New todos start unfinished", R`same(fn("Todo")("x").done, False, "done")`]] },
{ t: "Inheritance",
  body: ["A class can build on another: `class Cat(Animal):` gets everything `Animal` has and can add or replace methods.",
    "`super().__init__(...)` runs the parent's setup."],
  ex: R`class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return "..."
    def intro(self):
        return f"{self.name} says {self.speak()}"

class Cat(Animal):
    def speak(self):
        return "Meow"

print(Cat("Mia").intro())`,
  task: "Make `SavingsAccount` from `Account` with a `rate`. Its `add_interest()` adds `balance * rate` to the balance.",
  start: R`class Account:
    def __init__(self, balance=0):
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
`,
  sol: R`class Account:
    def __init__(self, balance=0):
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

class SavingsAccount(Account):
    def __init__(self, balance=0, rate=0.05):
        super().__init__(balance)
        self.rate = rate

    def add_interest(self):
        self.balance += self.balance * self.rate`,
  hint: "`class SavingsAccount(Account):` with `super().__init__(balance)` in its `__init__(self, balance, rate)`.",
  checks: [["It is an Account", R`need(issubclass(fn("SavingsAccount"), fn("Account")), "SavingsAccount should be built on Account.")`],
    ["Interest is added", R`s = fn("SavingsAccount")(200, 0.1); s.add_interest(); need(abs(s.balance - 220) < 1e-9, "200 at 0.1 should become 220."); s.deposit(5); need(abs(s.balance - 225) < 1e-9, "deposit should still work.")`]] },
{ t: "Dataclasses",
  body: ["For classes that mostly hold data, `@dataclass` writes `__init__`, `__str__` and `==` for you.",
    "List the fields with a type: `name: str`. A field can have a default."],
  ex: R`from dataclasses import dataclass

@dataclass
class Player:
    name: str
    score: int = 0

a = Player("Ana")
print(a)
print(a == Player("Ana", 0))`,
  task: "Make a dataclass `Expense` with `what: str`, `amount: float` and `category: str = \"other\"`.",
  start: R`from dataclasses import dataclass
`,
  sol: R`from dataclasses import dataclass

@dataclass
class Expense:
    what: str
    amount: float
    category: str = "other"`,
  hint: "Put `@dataclass` above `class Expense:` and list the three fields.",
  checks: [["It is a dataclass", R`import dataclasses
need(dataclasses.is_dataclass(fn("Expense")), "Put @dataclass above the class.")`],
    ["Fields and default work", R`E = fn("Expense"); e = E("bus", 2.5); same(e.category, "other", "category"); need(e == E("bus", 2.5, "other"), "Equal expenses should compare equal.")`]] },
{ t: "Properties",
  body: ["`@property` makes a method read like a plain value: `room.area` instead of `room.area()`.",
    "It is calculated fresh every time, so it can never get out of date."],
  ex: R`class Room:
    def __init__(self, w, h):
        self.w, self.h = w, h

    @property
    def area(self):
        return self.w * self.h

r = Room(3, 4)
r.w = 5
print(r.area)`,
  task: "Make `Cart` with a list `prices` and properties `total` (the sum) and `free_shipping` (True from 50).",
  sol: R`class Cart:
    def __init__(self):
        self.prices = []

    @property
    def total(self):
        return sum(self.prices)

    @property
    def free_shipping(self):
        return self.total >= 50`,
  hint: "Two methods, each with `@property` above it.",
  checks: [["total follows the list", R`c = fn("Cart")(); same(c.total, 0, "total"); c.prices.append(20); c.prices.append(30); same(c.total, 50, "total")`],
    ["free_shipping from 50", R`c = fn("Cart")(); c.prices.append(49); same(c.free_shipping, False, "free_shipping"); c.prices.append(1); same(c.free_shipping, True, "free_shipping")`]] },
{ t: "Generators",
  body: ["A function with `yield` hands out values one at a time and pauses in between, so it doesn't build a whole list in memory.",
    "Use it in a `for` loop, or take one value with `next(...)`."],
  ex: R`def countdown(n):
    while n > 0:
        yield n
        n -= 1

for x in countdown(3):
    print(x)`,
  task: "Write a generator `evens()` that yields 0, 2, 4, 6 and so on for ever.",
  sol: R`def evens():
    n = 0
    while True:
        yield n
        n += 2`,
  hint: "`while True:` is fine here, because `yield` pauses it.",
  checks: [["Yields even numbers one at a time", R`import inspect, itertools
need(inspect.isgeneratorfunction(fn("evens")), "Use yield.")
same(list(itertools.islice(fn("evens")(), 5)), [0, 2, 4, 6, 8], "The first five values")`]] },
{ t: "Testing with assert",
  body: ["`assert condition, \"message\"` does nothing when the condition is True and raises an error when it isn't.",
    "Write a few asserts for normal cases and edge cases. They tell you at once when a change breaks something."],
  ex: R`def double(n):
    return n * 2

assert double(4) == 8
assert double(0) == 0, "zero should stay zero"
print("All tests passed")`,
  task: "The tests are written. Fix `median` so they all pass and `OK` is printed.",
  start: R`def median(numbers):
    middle = len(numbers) // 2
    return numbers[middle]

assert median([5]) == 5
assert median([3, 1, 2]) == 2, "sort first"
assert median([4, 1, 3, 2]) == 2.5, "even length: average the middle two"
print("OK")`,
  sol: R`def median(numbers):
    ordered = sorted(numbers)
    middle = len(ordered) // 2
    if len(ordered) % 2:
        return ordered[middle]
    return (ordered[middle - 1] + ordered[middle]) / 2

assert median([5]) == 5
assert median([3, 1, 2]) == 2, "sort first"
assert median([4, 1, 3, 2]) == 2.5, "even length: average the middle two"
print("OK")`,
  hint: "Sort first. For an even length, average `ordered[middle - 1]` and `ordered[middle]`.",
  checks: [["The tests pass", R`printed("OK")`], ["median works on other lists", R`m = fn("median"); need(m([9, 7, 8, 1, 2]) == 7 and m([10, 0]) == 5, "median should work for any list.")`],
    ["The list isn't changed", R`d = [3, 1, 2]; fn("median")(d); same(d, [3, 1, 2], "The list you passed in")`]] },
{ t: "CSV data",
  body: ["CSV is the plain table format that spreadsheets export: one row per line, commas between columns. `import csv`.",
    "`csv.DictReader(f)` gives each row as a dictionary using the first line as keys. All values arrive as text."],
  ex: R`import csv, io

data = "city,temp\nOslo,4\nRome,17\n"
for row in csv.DictReader(io.StringIO(data)):
    print(row["city"], int(row["temp"]))`,
  task: "Write `spend_by_category(text)` that takes CSV text with `category,amount` columns and returns a dictionary of totals.",
  start: R`import csv, io
`,
  sol: R`import csv, io

def spend_by_category(text):
    totals = {}
    for row in csv.DictReader(io.StringIO(text)):
        name = row["category"]
        totals[name] = totals.get(name, 0) + float(row["amount"])
    return totals`,
  hint: "`io.StringIO(text)` lets the csv module read a string like a file.",
  checks: [["Totals per category", R`call("spend_by_category", ("category,amount\nfood,10\nbus,2.5\nfood,4\n",), {"food": 14.0, "bus": 2.5})`], ["Only a header", R`call("spend_by_category", ("category,amount\n",), {})`]] },
],
project: { title: "Text adventure", intro: "Your own adventure game with rooms, items and a way to win, built with classes.", inputs: ["north", "take key", "south", "east"],
 start: R`# Text adventure
`,
 steps: [
 { title: "Rooms", task: ["Make a class `Room` with `__init__(self, name, item=None)` that stores `name` and `item`, plus an empty dictionary `exits`.", "Add a method `connect(direction, room)` that stores the room in `exits`."], hint: "`self.exits[direction] = room`",
   sol: R`class Room:
    def __init__(self, name, item=None):
        self.name = name
        self.item = item
        self.exits = {}

    def connect(self, direction, room):
        self.exits[direction] = room
`, checks: [["Rooms connect", R`R_ = fn("Room"); a, b = R_("A"), R_("B", "map"); a.connect("north", b); need(a.exits == {"north": b} and b.item == "map" and a.item is None and b.exits == {}, "connect should store the room under the direction, and each room needs its own exits.")`]] },
 { title: "The player", task: ["Make a class `Player` with `__init__(self, room)`, storing `room` and an empty list `bag`.", "`move(direction)` changes room and returns True, or returns False if there is no exit that way. `take()` moves the room's item into the bag."], hint: "In `take`: if `self.room.item:` append it, then set it to `None`.",
   sol: R`class Room:
    def __init__(self, name, item=None):
        self.name = name
        self.item = item
        self.exits = {}

    def connect(self, direction, room):
        self.exits[direction] = room

class Player:
    def __init__(self, room):
        self.room = room
        self.bag = []

    def move(self, direction):
        if direction not in self.room.exits:
            return False
        self.room = self.room.exits[direction]
        return True

    def take(self):
        if self.room.item:
            self.bag.append(self.room.item)
            self.room.item = None
`, checks: [["Moving works", R`R_ = fn("Room"); a, b = R_("A"), R_("B"); a.connect("north", b); p = fn("Player")(a)
same(p.move("west"), False, "move('west')"); same(p.move("north"), True, "move('north')"); need(p.room is b, "The player should be in room B.")`], ["Taking moves the item", R`R_ = fn("Room"); r = R_("A", "lamp"); p = fn("Player")(r); p.take(); p.take(); same(p.bag, ["lamp"], "bag"); need(r.item is None, "The room should be empty afterwards.")`]] },
 { title: "The game", task: ["Build three rooms: a `Hall`, a `Library` to the north (with a `key`) and a `Treasury` to the east of the hall. Connect both ways.", "Read commands with `input`: a direction moves, `take key` takes, `quit` stops. Entering the Treasury with the key prints `You win!` and ends. Without it, print `It's locked` and stay."], hint: "Before moving, check whether `player.room.exits.get(command)` is the treasury and `\"key\" not in player.bag`.",
   sol: R`class Room:
    def __init__(self, name, item=None):
        self.name = name
        self.item = item
        self.exits = {}

    def connect(self, direction, room):
        self.exits[direction] = room

class Player:
    def __init__(self, room):
        self.room = room
        self.bag = []

    def move(self, direction):
        if direction not in self.room.exits:
            return False
        self.room = self.room.exits[direction]
        return True

    def take(self):
        if self.room.item:
            self.bag.append(self.room.item)
            self.room.item = None

hall = Room("Hall")
library = Room("Library", "key")
treasury = Room("Treasury")
hall.connect("north", library)
library.connect("south", hall)
hall.connect("east", treasury)
player = Player(hall)

while True:
    print(f"You are in the {player.room.name}.")
    command = input("> ")
    if command == "quit":
        break
    elif command == "take key":
        player.take()
    elif player.room.exits.get(command) is treasury and "key" not in player.bag:
        print("It's locked")
    elif not player.move(command):
        print("You can't go that way")
    elif player.room is treasury:
        print("You win!")
        break
`, checks: [["The right route wins", R`has("You win!")`], ["The door is locked without the key", R`o = run("east", "quit"); need("locked" in o and "You win!" not in o, "Without the key, print It's locked.")`], ["Wrong directions don't crash", R`run("west", "up", "quit")`]] },
 ] }
});
})();
