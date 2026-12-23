/* C#: extra projects. Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const step = (title, task, hint, files, checks, input) => ({ title, task: [].concat(task), hint, files, checks, input });
const code = (...parts) => parts.join("\n") + "\n";

const g1 = code('int secret = 42;', 'int guess = int.Parse(Console.ReadLine()!);', 'if (guess < secret)', '{', '    Console.WriteLine("Too low");', '}', 'else if (guess > secret)', '{', '    Console.WriteLine("Too high");', '}', 'else', '{', '    Console.WriteLine("Correct!");', '}');
const g2 = code('int secret = 42;', 'int guess = 0;', 'while (guess != secret)', '{', '    guess = int.Parse(Console.ReadLine()!);', '    if (guess < secret)', '    {', '        Console.WriteLine("Too low");', '    }', '    else if (guess > secret)', '    {', '        Console.WriteLine("Too high");', '    }', '    else', '    {', '        Console.WriteLine("Correct!");', '    }', '}');
const g3 = g2.replace("int guess = 0;\n", "int guess = 0;\nint tries = 0;\n").replace("ReadLine()!);\n", "ReadLine()!);\n    tries++;\n") + code('Console.WriteLine($"Tries: {tries}");');

const b1 = code('int[] scores = { 72, 95, 58, 84 };', 'int total = 0;', 'foreach (int score in scores)', '{', '    total += score;', '}', 'Console.WriteLine($"Average: {(double)total / scores.Length}");');
const b2 = b1 + code('int best = scores[0];', 'foreach (int score in scores)', '{', '    if (score > best)', '    {', '        best = score;', '    }', '}', 'Console.WriteLine($"Best: {best}");');
const grade = code('', 'string Grade(int score)', '{', '    if (score >= 90) return "A";', '    if (score >= 70) return "B";', '    return "C";', '}');
const b3 = b2 + code('foreach (int score in scores)', '{', '    Console.WriteLine($"{score} {Grade(score)}");', '}');

TropPath.extra("cs", [
{ title: "Guess the number", intro: "The computer holds a secret number and tells you whether each guess is too low or too high.",
  start: { "Program.cs": "// your guessing game starts here\n" },
  steps: [
    step("One guess", ["Make an `int` called `secret` holding 42, and read one line into an `int` called `guess`.", "Print `Too low`, `Too high` or `Correct!`."], "`int guess = int.Parse(Console.ReadLine()!);`",
      { "Program.cs": g1 }, [["Reads a number", "int guess = int.Parse(Console.ReadLine()!);", "int guess = int.Parse(Console.ReadLine());", "int guess = Convert.ToInt32(Console.ReadLine());"], ["Compares it with the secret", ["if (guess < secret)", '"Too low"', '"Too high"', '"Correct!"']]], "17\n"),
    step("Until you get it", ["Keep asking in a `while` loop until the guess equals the secret. Start `guess` at 0."], "`while (guess != secret) { ... }`",
      { "Program.cs": g2 }, [["Loops until right", "while (guess != secret) { ... Console.ReadLine()"]], "17\n60\n42\n"),
    step("Count the tries", ["Count the guesses in `tries`, and after the loop print `Tries: ` and the count."], "Add `tries++;` inside the loop.",
      { "Program.cs": g3 }, [["Counts inside the loop", ["int tries = 0;", "tries++"], ["int tries = 0;", "tries += 1"]], ["Prints the count", '$"Tries: {tries}"', '"Tries: " + tries']], "17\n60\n42\n"),
  ] },
{ title: "Grade book", intro: "Turn a list of test scores into an average, a best score and letter grades.",
  start: { "Program.cs": "// your grade book starts here\n" },
  steps: [
    step("The average", ["Make an `int[]` called `scores` with 72, 95, 58 and 84, and add them up into `total` with a loop.", "Print `Average: ` and the average with its decimals."], "`(double)total / scores.Length` keeps the decimals.",
      { "Program.cs": b1 }, [["An array of scores", "int[] scores = { 72, 95, 58, 84 };"], ["Adds them in a loop", "foreach (...) { ... total += _; }", "for (...) { ... total += _; }"], ["Divides keeping decimals", "(double)total / scores.Length", "total / (double)scores.Length", "total * 1.0 / scores.Length", '$"Average: {(double)total / scores.Length}"', '$"Average: {total / (double)scores.Length}"', '$"Average: {total * 1.0 / scores.Length}"'], ["Prints the average", '"Average: " + _', '$"Average: {(double)total / scores.Length}"', '$"Average: {total / (double)scores.Length}"', '$"Average: {total * 1.0 / scores.Length}"']]),
    step("The best score", ["Find the highest score in `best`, starting from the first one, and print `Best: ` with it."], "`if (score > best) best = score;`",
      { "Program.cs": b2 }, [["Keeps the highest", ["int best = scores[0];", "best = _;"], ["int best = 0;", "best = _;"], "scores.Max()"], ["Prints it", '$"Best: {best}"', '"Best: " + best']]),
    step("Letter grades", ["Write a method `Grade(int score)` that returns `A` from 90, `B` from 70, otherwise `C`.", "Print each score with its grade, like `72 B`."], "Put the method at the bottom of the file, then loop over the scores.",
      { "Program.cs": b3 + grade }, [["A Grade method", "string Grade(int @s)"], ["A from 90 and B from 70", [">= 90", ">= 70"], ["> 89", "> 69"]], ["Prints score and grade", '$"{score} {Grade(score)}"', 'score + " " + Grade(score)', "Grade(score)"]]),
  ] },
]);
})();
