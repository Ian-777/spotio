require("dotenv").config();

const fs = require("fs/promises");
const path = require("path");

const pool = require("../src/config/db");

const UPLOADS_DIR = path.join(__dirname, "../src/uploads");

// Todas las columnas que guardan rutas de archivos subidos.
// Si agregas una tabla nueva con archivos, agrégala aquí.
const FILE_COLUMNS = [
  { table: "store_images", column: "image_url" },
  { table: "events", column: "image_url" },
  { table: "event_images", column: "image_url" },
  { table: "event_comment_media", column: "media_url" },
    { table: "photos", column: "image_url" },
  { table: "store_videos", column: "video_url" },
];

function toBaseName(url) {
  const withoutQuery = String(url).split("?")[0];
  return path.basename(withoutQuery);
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function loadReferences() {

  // keepNames: cualquier nombre referenciado (conservador).
  // localNames: solo los que apuntan a /uploads/ (para detectar rotos).
  const keepNames = new Set();
  const localNames = new Map();

  for (const { table, column } of FILE_COLUMNS) {

    const result = await pool.query(
      `SELECT ${column} AS url FROM ${table} WHERE ${column} IS NOT NULL;`
    );

    for (const row of result.rows) {

      const name = toBaseName(row.url);

      keepNames.add(name);

      if (String(row.url).startsWith("/uploads/")) {
        localNames.set(name, `${table}.${column}`);
      }

    }

    console.log(`  ${table}.${column}: ${result.rows.length} referencias`);

  }

  return { keepNames, localNames };

}

async function main() {

  const args = process.argv.slice(2);

  const doDelete = args.includes("--delete");
  const force = args.includes("--force");

  const ageArg = args.find((arg) =>
    arg.startsWith("--min-age-hours=")
  );

  const minAgeHours = ageArg
    ? Number(ageArg.split("=")[1])
    : 24;

  if (!Number.isFinite(minAgeHours) || minAgeHours < 0) {
    throw new Error("--min-age-hours debe ser un número válido.");
  }

  console.log(
    doDelete
      ? "MODO: BORRAR archivos huérfanos"
      : "MODO: simulación (no se borra nada). Usa --delete para borrar."
  );
  console.log(`Carpeta: ${UPLOADS_DIR}`);
  console.log(`Edad mínima: ${minAgeHours} h\n`);

  console.log("Leyendo referencias de la base de datos:");

  const { keepNames, localNames } = await loadReferences();

  const entries = await fs.readdir(UPLOADS_DIR, {
    withFileTypes: true,
  });

  const files = entries.filter(
    (entry) => entry.isFile() && !entry.name.startsWith(".")
  );

  console.log(`\nArchivos en disco: ${files.length}`);

  if (keepNames.size === 0 && files.length > 0 && !force) {
    throw new Error(
      "La base de datos no tiene ninguna referencia pero hay archivos en disco. " +
      "Probablemente es otra base de datos. Si es intencional, usa --force."
    );
  }

  const now = Date.now();
  const minAgeMs = minAgeHours * 60 * 60 * 1000;

  const orphans = [];
  let referenced = 0;
  let tooYoung = 0;

  for (const file of files) {

    if (keepNames.has(file.name)) {
      referenced++;
      continue;
    }

    const fullPath = path.join(UPLOADS_DIR, file.name);
    const stats = await fs.stat(fullPath);

    if (now - stats.mtimeMs < minAgeMs) {
      tooYoung++;
      continue;
    }

    orphans.push({
      name: file.name,
      path: fullPath,
      size: stats.size,
    });

  }

  const diskNames = new Set(files.map((file) => file.name));

  const broken = [...localNames.entries()].filter(
    ([name]) => !diskNames.has(name)
  );

  console.log(`Con referencia (se conservan): ${referenced}`);
  console.log(`Muy recientes (se conservan): ${tooYoung}`);
  console.log(`Huérfanos: ${orphans.length}`);

  const totalSize = orphans.reduce(
    (sum, orphan) => sum + orphan.size,
    0
  );

  if (orphans.length > 0) {

    console.log(`\nArchivos huérfanos (${formatSize(totalSize)} en total):`);

    orphans.forEach((orphan) =>
      console.log(`  ${orphan.name}  (${formatSize(orphan.size)})`)
    );

  }

  if (broken.length > 0) {

    console.log(
      `\nAtención: ${broken.length} referencias en la base apuntan a archivos que NO existen:`
    );

    broken.forEach(([name, source]) =>
      console.log(`  ${name}  ← ${source}`)
    );

  }

  if (!doDelete) {

    console.log("\nSimulación terminada. No se borró nada.");

    return;

  }

  let deleted = 0;
  let failed = 0;

  for (const orphan of orphans) {

    try {

      await fs.unlink(orphan.path);

      deleted++;

    } catch (error) {

      failed++;

      console.log(`No se pudo borrar ${orphan.name}: ${error.message}`);

    }

  }

  console.log(
    `\nBorrados: ${deleted}. Fallidos: ${failed}. Liberado: ${formatSize(totalSize)}.`
  );

}

main()
  .catch((error) => {
    console.error("\nERROR:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());