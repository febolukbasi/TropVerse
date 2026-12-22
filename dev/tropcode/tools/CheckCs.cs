// Compiles and runs many small C# programs in one process, for verify_cs.mjs and verify_cs_practice.mjs.
// Input: a JSON file of jobs { id, files: { name: source }, input }. Output: JSON of { id, ok, out, err }.
using System.Globalization;
using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

// the usings a `dotnet new console` project adds by itself
const string Usings = "global using System;\nglobal using System.IO;\nglobal using System.Linq;\nglobal using System.Collections.Generic;\nglobal using System.Net.Http;\nglobal using System.Threading;\nglobal using System.Threading.Tasks;\n";
CultureInfo.DefaultThreadCurrentCulture = CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
var refs = ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")!).Split(Path.PathSeparator)
    .Where(p => !Path.GetFileName(p).StartsWith("Microsoft.CodeAnalysis")).Select(p => (MetadataReference)MetadataReference.CreateFromFile(p)).ToList();
var options = new CSharpCompilationOptions(OutputKind.ConsoleApplication, nullableContextOptions: NullableContextOptions.Enable);
var jobs = JsonSerializer.Deserialize<List<Job>>(File.ReadAllText(args[0]), new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;
var real = Console.Out;
var results = new List<object>();
var home = Directory.GetCurrentDirectory();
foreach (var job in jobs)
{
    var trees = job.Files.Where(f => f.Key.EndsWith(".cs")).Select(f => CSharpSyntaxTree.ParseText(f.Value, path: f.Key)).Append(CSharpSyntaxTree.ParseText(Usings));
    var compilation = CSharpCompilation.Create("job", trees, refs, options);
    var bytes = new MemoryStream();
    var emit = compilation.Emit(bytes);
    if (!emit.Success)
    {
        results.Add(new { id = job.Id, ok = false, @out = "", err = string.Join(" | ", emit.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error).Take(3)) });
        continue;
    }
    var folder = Directory.CreateTempSubdirectory("cs-");
    Directory.SetCurrentDirectory(folder.FullName);
    var printed = new LimitedWriter();
    Console.SetOut(printed);
    Console.SetIn(new StringReader(job.Input ?? ""));
    var context = new AssemblyLoadContext("job", true);
    bytes.Position = 0;
    var entry = context.LoadFromStream(bytes).EntryPoint!;
    var error = "";
    var thread = new Thread(() =>
    {
        try { entry.Invoke(null, entry.GetParameters().Length == 0 ? null : new object[] { Array.Empty<string>() }); }
        catch (TargetInvocationException e) { error = e.InnerException!.GetType().Name + ": " + e.InnerException.Message; }
    }) { IsBackground = true };
    thread.Start();
    if (!thread.Join(2000)) error = "timed out";
    Console.SetOut(real);
    results.Add(new { id = job.Id, ok = error == "", @out = printed.ToString().Replace("\r", ""), err = error });
    Directory.SetCurrentDirectory(home);
    folder.Delete(true);
    context.Unload();
}
Console.WriteLine(JsonSerializer.Serialize(results));
Environment.Exit(0);

record Job(string Id, Dictionary<string, string> Files, string? Input);

class LimitedWriter : StringWriter
{
    public LimitedWriter() { NewLine = "\n"; }
    public override void Write(char value) { Guard(); base.Write(value); }
    public override void Write(string? value) { Guard(); base.Write(value); }
    void Guard() { if (GetStringBuilder().Length > 4000) throw new InvalidOperationException("too much output"); }
}
