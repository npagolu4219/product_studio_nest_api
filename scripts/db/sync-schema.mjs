// Copies drizzle-kit's introspection output (drizzle-pull/) into src/database/schema/ with three fixes:
//  1. drops the "InProduct" suffix from every export (productDocGenerationInProduct -> prdDocGeneration)
//  2. maps bigserial/bigint columns to JS numbers: BigInt can't be serialised to JSON, and every id in this
//     schema is far below Number.MAX_SAFE_INTEGER (2^53)
//  3. removes unused imports (the project compiles with noUnusedLocals)
//  4. adds a header saying the files are generated
// Run via `npm run db:pull` whenever the Liquibase scripts change.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const header = (what) =>
  `// GENERATED from the product schema by \`npm run db:pull\` (drizzle-kit pull + scripts/db/sync-schema.mjs).\n` +
  `// Do not edit by hand: change the Liquibase scripts, reload the local DB, and pull again.\n// ${what}\n/* eslint-disable */\n`;

/** Drops names from `import { a, b } from "x"` lines that the file never uses (drizzle-kit imports a fixed set). */
const pruneImports = (src) =>
  src.replace(/^import \{([^}]+)\} from ("[^"]+");?$/gm, (line, names, from) => {
    const body = src.replace(line, '');
    const used = names.split(',').map((n) => n.trim()).filter((n) => n && new RegExp(`\\b${n}\\b`).test(body));
    return used.length ? `import { ${used.join(', ')} } from ${from};` : '';
  });

const fix = (src) =>
  pruneImports(src
    .replace(/\b(\w+?)InProducts\b/g, (_, n) => (n.endsWith('s') || n.endsWith('Criteria') ? n : n.endsWith('y') ? n.slice(0, -1) + 'ies' : n + 's')) // one-to-many: epicGoalsInProducts -> epicGoals, featureInProducts -> features
    .replace(/InProduct(?=Relations\b|\b)/g, '')
    .replace(/from "\.\/schema"/g, 'from "./product.schema"')
    .replace(/bigserial\(\{ mode: "bigint" \}\)/g, 'bigserial({ mode: "number" })')
    .replace(/bigint\(([^)]*)\{ mode: "bigint" \}\)/g, 'bigint($1{ mode: "number" })')
    .replace(/^\s*\/\/ You can use \{ mode: "bigint" \}.*\n/gm, ''));

mkdirSync('src/database/schema', { recursive: true });
writeFileSync('src/database/schema/product.schema.ts', header('Tables and sequences of the product schema.') + fix(readFileSync('drizzle-pull/schema.ts', 'utf8')));
writeFileSync(
  'src/database/schema/product.relations.ts',
  header('Relations between product tables (from foreign keys).') + fix(readFileSync('drizzle-pull/relations.ts', 'utf8'))
);
console.log('schema synced to src/database/schema/');
