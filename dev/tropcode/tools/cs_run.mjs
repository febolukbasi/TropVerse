// Builds CheckCs.cs once with the .NET SDK's own compiler libraries (no downloads), then runs a batch of jobs.
import { writeFileSync, mkdtempSync, copyFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export function runCs(jobs) {
  const sdk = execFileSync("dotnet", ["--list-sdks"]).toString().trim().split("\n").pop().match(/^(\S+) \[(.+)\]$/);
  const roslyn = join(sdk[2], sdk[1], "Roslyn", "bincore");
  const work = mkdtempSync(join(tmpdir(), "checkcs-"));
  copyFileSync(join(here, "CheckCs.cs"), join(work, "Program.cs"));
  const ref = n => `<Reference Include="${n}"><HintPath>${join(roslyn, n + ".dll")}</HintPath></Reference>`;
  writeFileSync(join(work, "CheckCs.csproj"), `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net${sdk[1].split(".")[0]}.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable></PropertyGroup><ItemGroup>${ref("Microsoft.CodeAnalysis")}${ref("Microsoft.CodeAnalysis.CSharp")}</ItemGroup></Project>`);
  execFileSync("dotnet", ["build", "-c", "Release", "-o", join(work, "bin")], { cwd: work, stdio: "pipe" });
  writeFileSync(join(work, "jobs.json"), JSON.stringify(jobs));
  const out = execFileSync("dotnet", [join(work, "bin", "CheckCs.dll"), join(work, "jobs.json")], { maxBuffer: 1 << 26 }).toString();
  return Object.fromEntries(JSON.parse(out.trim().split("\n").pop()).map(r => [r.id, r]));
}
