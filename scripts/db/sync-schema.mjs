// Copies drizzle-kit's introspection output into src/database/schema/ with these fixes:
//  1. drops the "In<Schema>" suffix from every export (prdDocGenerationInProduct -> prdDocGeneration)
//  2. maps bigserial/bigint columns to JS numbers: BigInt can't be serialised to JSON, and every id in these
//     schemas is far below Number.MAX_SAFE_INTEGER (2^53)
//  3. removes unused imports (the project compiles with noUnusedLocals)
//  4. corrects two defaults drizzle-kit prints wrongly ('' and '{}')
//  5. adds a header saying the files are generated
// Usage: node scripts/db/sync-schema.mjs [product|studio]   (default: product). Run via npm run db:pull / db:pull-studio.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const name = process.argv[2] ?? 'product';
const SCHEMAS = {
  product: { dir: 'drizzle-pull', suffix: 'Product', source: 'the Liquibase scripts' },
  // No relations file for studio: many tables point at users more than once, and drizzle-kit's generated names
  // collide. Studio code uses explicit joins instead.
  studio: { dir: 'drizzle-pull-studio', suffix: 'Studio', source: 'db/studio migrations', relations: false }
};
const cfg = SCHEMAS[name];
if (!cfg) throw new Error(`Unknown schema "${name}". Use one of: ${Object.keys(SCHEMAS).join(', ')}`);

const header = (what) =>
  `// GENERATED from the ${name} schema by \`npm run db:pull${name === 'product' ? '' : '-' + name}\` (drizzle-kit pull + scripts/db/sync-schema.mjs).\n` +
  `// Do not edit by hand: change ${cfg.source}, reload the local DB, and pull again.\n// ${what}\n/* eslint-disable */\n`;

/** Drops names from `import { a, b } from "x"` lines that the file never uses (drizzle-kit imports a fixed set). */
const pruneImports = (src) =>
  src.replace(/^import \{([^}]+)\} from ("[^"]+");?$/gm, (line, names, from) => {
    const body = src.replace(line, '');
    const used = names.split(',').map((n) => n.trim()).filter((n) => n && new RegExp(`\\b${n}\\b`).test(body));
    return used.length ? `import { ${used.join(', ')} } from ${from};` : '';
  });

const plural = (n) => (n.endsWith('s') || n.endsWith('Criteria') ? n : n.endsWith('y') ? n.slice(0, -1) + 'ies' : n + 's');

const fix = (src) =>
  pruneImports(src
    .replace(new RegExp(`\\b(\\w+?)In${cfg.suffix}s\\b`, 'g'), (_, n) => plural(n)) // one-to-many: featureInProducts -> features
    .replace(new RegExp(`In${cfg.suffix}(?=Relations\\b|\\b)`, 'g'), '')
    .replace(/from "\.\/schema"/g, `from "./${name}.schema"`)
    .replace(/bigserial\(\{ mode: "bigint" \}\)/g, 'bigserial({ mode: "number" })')
    .replace(/bigint\(([^)]*)\{ mode: "bigint" \}\)/g, 'bigint($1{ mode: "number" })')
    .replace(/^\s*\/\/ You can use \{ mode: "bigint" \}.*\n/gm, '')
    // drizzle-kit mis-prints two defaults: '' (as an unterminated quote) and '{}' (as [""], an array holding one empty string).
    .replace(/\.default\('\)/g, ".default('')")
    .replace(/\.default\(\[""\]\)/g, '.default([])'));

mkdirSync('src/database/schema', { recursive: true });
writeFileSync(`src/database/schema/${name}.schema.ts`, header(`Tables of the ${name} schema.`) + fix(readFileSync(`${cfg.dir}/schema.ts`, 'utf8')));
if (cfg.relations !== false) writeFileSync(`src/database/schema/${name}.relations.ts`, header(`Relations between ${name} tables (from foreign keys).`) + fix(readFileSync(`${cfg.dir}/relations.ts`, 'utf8')));
console.log(`${name} schema synced to src/database/schema/`);
