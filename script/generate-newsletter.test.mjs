import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { dateOffset, isBiweeklyEdition, readNewsletterPosts, generateNewsletterDraft, generateNewsletterEdition, writeNewsletterEdition } from "./generate-newsletter.mjs";

const published = [
  { id: "uno", title: "Un artículo", description: "Descripción de prueba", date: "2026-10-27" },
  { id: "anterior", title: "Antiguo", description: "Fuera del periodo", date: "2026-10-18" },
  { id: "limite", title: "Límite", description: "Inicio inclusivo", date: "2026-10-19" },
];
const scheduled = [
  { id: "proximo", title: "Próximo post", description: "Todavía privado", date: "2026-11-03" },
  { id: "vencido", title: "Atrasado", description: "No anticipar", date: "2026-10-30" },
];

test("ediciones ancladas cada 14 días", () => {
  assert.equal(isBiweeklyEdition("2026-11-02"), true);
  assert.equal(isBiweeklyEdition("2026-11-09"), false);
  assert.equal(isBiweeklyEdition("2026-11-16"), true);
  assert.equal(isBiweeklyEdition("2026-10-19"), false);
  assert.equal(dateOffset("2027-01-01", -1), "2026-12-31");
  assert.throws(() => isBiweeklyEdition("2026-02-30"));
});

test("usa únicamente publicaciones de los últimos 14 días y anticipos futuros", () => {
  const { draft, notes } = generateNewsletterEdition({ published, scheduled, editionDate: "2026-11-02" });
  assert.match(draft, /Un artículo/);
  assert.match(draft, /Límite/);
  assert.doesNotMatch(draft, /Antiguo/);
  assert.doesNotMatch(draft, /Próximo post|Pendiente de aprobar|Inventario de fuentes/);
  assert.match(notes, /Próximo post/);
  assert.doesNotMatch(notes, /Atrasado/);
  assert.match(notes, /Pendiente de aprobar por el redactor/);
  assert.match(notes, /El autor aprueba la versión final/);
});

test("no inventa artículos ni próximos títulos cuando no hay material", () => {
  const { draft, notes } = generateNewsletterEdition({ published: [], scheduled: [], editionDate: "2026-11-02" });
  assert.match(draft, /No hay artículos publicados/);
  assert.match(notes, /No hay títulos programados/);
});

test("lee carpetas recursivas y elimina el prefijo numérico del slug", async () => {
  const dir = await mkdtemp(join(tmpdir(), "newsletter-test-"));
  try {
    await mkdir(join(dir, "series"));
    await writeFile(join(dir, "series", "42-ejemplo.md"), "---\ntitle: Ejemplo\ndescription: Contenido probado\ndate: 2026-11-03\n---\nTexto");
    const posts = await readNewsletterPosts(dir);
    assert.equal(posts.length, 1);
    assert.equal(posts[0].id, "series/42-ejemplo");
    assert.equal(posts[0].title, "Ejemplo");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("el andamiaje distingue jerarquía editorial y material interno de fuentes", () => {
  const { draft, notes } = generateNewsletterEdition({ published, scheduled, editionDate: "2026-11-02" });
  assert.match(draft, /\*\*Asunto:\*\*/);
  assert.match(draft, /\*\*Preheader:\*\*/);
  assert.match(draft, /## Lectura destacada/);
  assert.match(draft, /## Para profundizar/);
  assert.match(draft, /## Una idea para aplicar/);
  assert.match(draft, /## Una pregunta para cerrar/);
  assert.match(notes, /## Inventario de fuentes \(solo uso interno\)/);
  assert.match(notes, /## Novedades del sector/);
  assert.doesNotMatch(draft, /Inventario de fuentes|Propuestas pendientes|Antes de programar/);

  const body = draft.split("<!-- INICIO DEL CUERPO EDITORIAL: revisar y copiar solo tras aprobación -->")[1]
    ?.split("<!-- FIN DEL CUERPO EDITORIAL -->")[0];
  assert.ok(body, "el cuerpo editable debe estar delimitado");
  assert.match(body, /Un artículo/);
  assert.doesNotMatch(body, /Próximo post/);
  assert.doesNotMatch(body, /Pendiente de aprobar por el redactor/);
  assert.doesNotMatch(body, /## Inventario de fuentes/);
});

test("la fuente más reciente es solo candidata, no una decisión editorial validada", () => {
  const draft = generateNewsletterDraft({
    published: [
      { id: "antiguo", title: "Texto antiguo", description: "Comparar", date: "2026-10-25" },
      { id: "nuevo", title: "Texto nuevo", description: "Analizar", date: "2026-10-30" },
      { id: "extra", title: "Texto extra", description: "Verificar", date: "2026-10-28" },
      { id: "cuarto", title: "Texto cuarto", description: "Comprobar", date: "2026-10-26" },
    ],
    scheduled: [],
    editionDate: "2026-11-02",
  });
  assert.ok(draft.indexOf("Texto nuevo") < draft.indexOf("Texto extra"));
  assert.match(draft, /## Lecturas rápidas/);
  assert.match(draft, /Texto antiguo/);
});

test("guarda editorial y notas por separado sin sobrescribir una edición", async () => {
  const dir = await mkdtemp(join(tmpdir(), "newsletter-storage-"));
  const root = join(dir, "repo");
  const draftPath = join(root, "newsletters/drafts/2026-11-02.md");
  const notesPath = join(dir, "private/2026-11-02.md");
  try {
    await mkdir(root);
    const edition = generateNewsletterEdition({ published, scheduled, editionDate: "2026-11-02" });
    await writeNewsletterEdition({ root, draftPath, notesPath, ...edition });
    assert.doesNotMatch(await readFile(draftPath, "utf8"), /Próximo post/);
    assert.match(await readFile(notesPath, "utf8"), /Próximo post/);
    await assert.rejects(writeNewsletterEdition({ root, draftPath, notesPath, draft: "overwrite", notes: "overwrite" }), /no se sobrescribe/);
    assert.equal(await readFile(draftPath, "utf8"), edition.draft);
    assert.equal(await readFile(notesPath, "utf8"), edition.notes);

    // If only one file exists, a failed pair write must not leave a new notes file.
    const newNotesPath = join(dir, "private/other.md");
    await assert.rejects(writeNewsletterEdition({ root, draftPath, notesPath: newNotesPath, ...edition }), /no se sobrescribe/);
    await assert.rejects(readFile(newNotesPath), { code: "ENOENT" });
    assert.equal(await readFile(draftPath, "utf8"), edition.draft);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("rechaza notas dentro del repositorio, incluso a través de un enlace", async () => {
  const dir = await mkdtemp(join(tmpdir(), "newsletter-private-"));
  const root = join(dir, "repo");
  const draftPath = join(root, "newsletters/drafts/2026-11-02.md");
  try {
    await mkdir(root);
    for (const name of ["private", "..private"]) {
      await assert.rejects(writeNewsletterEdition({ root, draftPath, notesPath: join(root, name, "notes.md"), draft: "Public", notes: "Private" }), /fuera del repositorio/);
    }
    const link = join(dir, "external-link");
    await symlink(root, link, process.platform === "win32" ? "junction" : "dir");
    await assert.rejects(writeNewsletterEdition({ root, draftPath, notesPath: join(link, "notes.md"), draft: "Public", notes: "Private" }), /fuera del repositorio/);
    await assert.rejects(readFile(draftPath), { code: "ENOENT" });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("la CLI separa la salida editorial del material privado y rechaza sobrescrituras", async () => {
  const dir = await mkdtemp(join(tmpdir(), "newsletter-cli-"));
  const postsDir = join(dir, "posts");
  const draftsDir = join(dir, "upcoming");
  const output = join(dir, "editorial/2026-11-02.md");
  const notes = join(dir, "private/2026-11-02.md");
  try {
    await mkdir(postsDir);
    await mkdir(draftsDir);
    await writeFile(join(draftsDir, "private.md"), "---\ntitle: Candidato privado\ndescription: Solo notas\ndate: 2026-11-03\n---\n");
    const args = [fileURLToPath(new URL("./generate-newsletter.mjs", import.meta.url)), "--date", "2026-11-02", "--posts-dir", postsDir, "--drafts-dir", draftsDir, "--output", output, "--notes-output", notes];
    const run = promisify(execFile);
    const { stdout } = await run(process.execPath, args);
    assert.ok(stdout.includes(output));
    assert.ok(stdout.includes(notes));
    assert.doesNotMatch(stdout, /Candidato privado/);
    assert.doesNotMatch(await readFile(output, "utf8"), /Candidato privado|Inventario de fuentes/);
    assert.match(await readFile(notes, "utf8"), /Candidato privado/);
    await assert.rejects(run(process.execPath, args), /no se sobrescribe/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
