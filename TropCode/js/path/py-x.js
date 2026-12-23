/* Python: extra projects. Checks are Python, as in the path. Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const R = String.raw;
const g1 = R`secret = 42
guess = int(input("Guess: "))
if guess < secret:
    print("Too low")
elif guess > secret:
    print("Too high")
else:
    print("Correct!")
`;
const g2 = R`secret = 42
guess = 0
while guess != secret:
    guess = int(input("Guess: "))
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
    else:
        print("Correct!")
`;
const g3 = g2.replace("guess = 0\n", "guess = 0\ntries = 0\n").replace('input("Guess: "))\n', 'input("Guess: "))\n    tries += 1\n') + 'print(f"Tries: {tries}")\n';
const b1 = R`scores = [72, 95, 58, 84]
average = sum(scores) / len(scores)
print(f"Average: {average}")
`;
const b2 = b1 + R`best = max(scores)
print(f"Best: {best}")
`;
const b3 = b2 + R`

def grade(score):
    if score >= 90:
        return "A"
    if score >= 70:
        return "B"
    return "C"


for score in scores:
    print(score, grade(score))
`;

TropPath.extra("py", [
{ title: "Guess the number", intro: "The computer holds a secret number and tells you whether each guess is too low or too high.", inputs: ["17", "60", "42"],
  start: "# Guess the number\n",
  steps: [
    { title: "One guess", task: ["Make `secret` with the value 42. Ask for a whole number with `input` and keep it in `guess`.", "Print `Too low`, `Too high` or `Correct!`."], hint: "`guess = int(input(\"Guess: \"))`, then `if` / `elif` / `else`.", sol: g1,
      checks: [["Says when a guess is too low or too high", R`need("Too low" in run(1, 42), "A guess of 1 should print Too low."); need("Too high" in run(99, 42), "A guess of 99 should print Too high.")`], ["Says when it is right", R`need("Correct!" in run(42), "A guess of 42 should print Correct!")`]] },
    { title: "Until you get it", task: ["Keep asking in a `while` loop until the guess equals the secret."], hint: "Start with `guess = 0` and loop `while guess != secret:`.", sol: g2,
      checks: [["Keeps asking until right", R`o = run(1, 99, 42); need("Too low" in o and "Too high" in o and "Correct!" in o, "With 1, 99, 42 you should see all three messages.")`]] },
    { title: "Count the tries", task: ["Count the guesses, and after the loop print `Tries: 3` with your count."], hint: "`tries += 1` inside the loop.", sol: g3,
      checks: [["Counts every guess", R`need("Tries: 3" in run(1, 99, 42), "Three guesses should print Tries: 3"); need("Tries: 1" in run(42), "One guess should print Tries: 1")`]] },
  ] },
{ title: "Grade book", intro: "Turn a list of test scores into an average, a best score and letter grades.",
  start: "# Grade book\n",
  steps: [
    { title: "The average", task: ["Make a list `scores` with 72, 95, 58 and 84. Work out `average` and print `Average: 77.25`."], hint: "`sum(scores) / len(scores)`", sol: b1,
      checks: [["The average is right", R`same(get("average"), 77.25, "average")`], ["Prints it", R`has("Average: 77.25")`]] },
    { title: "The best score", task: ["Keep the highest score in `best` and print `Best: 95`."], hint: "`max(scores)`", sol: b2,
      checks: [["best is the highest score", R`same(get("best"), 95, "best")`], ["Prints it", R`has("Best: 95")`]] },
    { title: "Letter grades", task: ["Write `grade(score)`: `A` from 90, `B` from 70, otherwise `C`.", "Then print each score with its grade, like `72 B`."], hint: "Three `return`s, then a `for` loop.", sol: b3,
      checks: [["grade gives A, B and C", R`call("grade", [90], "A"); call("grade", [89], "B"); call("grade", [70], "B"); call("grade", [69], "C")`], ["Prints every score with its grade", R`printed("72 B"); printed("95 A"); printed("58 C"); printed("84 B")`]] },
  ] },
]);
})();
