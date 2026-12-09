// Génère le site statique dans dist/ :
//   dist/index.html      → version FR
//   dist/en/index.html   → version EN
//   + copie de public/ (images, css, js, favicon, .htaccess)
const ejs = require("ejs");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const PUBLIC = path.join(ROOT, "public");
const LANGS = ["fr", "en"];

const readJSON = (...p) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf-8"));

async function build() {
  // dossier de sortie propre
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  // assets statiques
  if (fs.existsSync(PUBLIC)) {
    fs.cpSync(PUBLIC, OUT, { recursive: true });
  } else {
    console.warn("⚠ Dossier public/ introuvable : aucun asset copié.");
  }

  const data = readJSON("data", "projects.json");

  for (const lang of LANGS) {
    const t = readJSON("locales", `${lang}.json`);
    const html = await ejs.renderFile(
      path.join(ROOT, "views", "index.ejs"),
      { ...data, t, lang },
      { async: false }
    );

    const dir = lang === "fr" ? OUT : path.join(OUT, lang);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
    console.log(`✓ ${path.relative(ROOT, path.join(dir, "index.html"))}`);
  }

  console.log("Build terminé → dist/");
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
