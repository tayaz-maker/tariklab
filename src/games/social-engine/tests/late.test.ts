// What the build sends after the first screen (scripts/social-engine/build.mjs: LATE) has names that are filled when it has come. A module
// that reads one of them while it is being loaded would read nothing; read straight from the source, as every other test does, that never
// shows. So the source is looked at instead.
import { dosyalar } from "./kaynak.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import ts from "typescript";

const SRC = new URL("..", import.meta.url).pathname,
  BUILD = readFileSync(new URL("../../../../scripts/social-engine/build.mjs", import.meta.url), "utf8"),
  LATE = new Set([.../const LATE = \[([^\]]*)\]/.exec(BUILD)![1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));

test("nothing that comes after the first screen is read before it has come", () => {
  assert.ok(LATE.size > 15);
  const early: string[] = [];
  for (const dir of ["core", "world", "sim", "render", "ui"]) for (const f of dosyalar(dir)) {
    if (!f.endsWith(".ts") || f.endsWith(".d.ts")) continue;
    const file = ts.createSourceFile(f, readFileSync(join(SRC, dir, f), "utf8"), ts.ScriptTarget.ES2022, true),
      from = new Map<string, string>(),
      resolve = (s: ts.Expression): string => posix.join(dir, posix.dirname(f), (s as ts.StringLiteral).text);
    for (const s of file.statements) {
      // passed on under its own name, by a module that is there from the start: nobody would ever fill that one
      if (ts.isExportDeclaration(s) && s.moduleSpecifier && !s.isTypeOnly && LATE.has(resolve(s.moduleSpecifier))) early.push(`${dir}/${f} passes on ${resolve(s.moduleSpecifier)}`);
      if (!ts.isImportDeclaration(s) || s.importClause?.isTypeOnly || !LATE.has(resolve(s.moduleSpecifier))) continue;
      const names = s.importClause?.namedBindings;
      if (names && ts.isNamespaceImport(names)) from.set(names.name.text, resolve(s.moduleSpecifier));
      else if (names) for (const e of names.elements) if (!e.isTypeOnly) from.set(e.name.text, resolve(s.moduleSpecifier));
    }
    const look = (n: ts.Node): void => {
      if (ts.isFunctionLike(n) || ts.isImportDeclaration(n) || ts.isTypeNode(n)) return;
      if (ts.isIdentifier(n) && from.has(n.text) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n))
        early.push(`${dir}/${f}:${file.getLineAndCharacterOfPosition(n.getStart()).line + 1} reads ${n.text} of ${from.get(n.text)}`);
      n.forEachChild(look);
    };
    look(file);
  }
  assert.deepEqual(early, []);
});

test("every parcel can be filled: its names stand at the start of a line", () => {
  for (const f of LATE) {
    const text = readFileSync(join(SRC, f), "utf8"),
      file = ts.createSourceFile(f, text, ts.ScriptTarget.ES2022, true),
      said = new Set([...text.matchAll(/^export (?:const|let|function|class) (\w+)/gm)].map((m) => m[1]).concat([...text.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((q) => q.trim().split(/\s+as\s+/).pop()!))));
    for (const s of file.statements) {
      if (!ts.canHaveModifiers(s) || !ts.getModifiers(s)?.some((q) => q.kind === ts.SyntaxKind.ExportKeyword) || ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) continue;
      const names = ts.isVariableStatement(s) ? s.declarationList.declarations.map((d) => (d.name as ts.Identifier).text) : [(s as ts.FunctionDeclaration).name!.text];
      for (const n of names) assert.ok(said.has(n), `${f}: ${n} is not among the names the build would fill`);
    }
  }
});

test("the street behind the title goes on for days without any of it", () => {
  const out = execFileSync(process.execPath, ["--experimental-strip-types", "--no-warnings", new URL("held.mjs", import.meta.url).pathname], { encoding: "utf8" });
  assert.match(out, /three streets, two days each/);
});
