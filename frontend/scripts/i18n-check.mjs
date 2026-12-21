#!/usr/bin/env node
/**
 * Checks the translations in src/locales/ against the code in src/.
 *
 * Errors (exit 1):
 *   - a key used in the code (t("…"), $t("…"), keypath="…") is not in en.json
 *   - a key in en.json is used nowhere (dead text)
 *   - a key in another language file is not in en.json (typo or stale key)
 *   - a translation's {placeholders} differ from the English ones
 *   - a value with a bare @ or | (vue-i18n syntax: write {'@'} or {'|'})
 * Warnings:
 *   - keys missing from a language (shown in English until translated)
 *   - English that still looks hard-coded in a template (--strict: an error)
 *
 *   node scripts/i18n-check.mjs [--strict] [--missing fr]
 *     --missing <code>  list the keys that language still lacks
 *
 * Every *.json file in src/locales/ is a language; en.json is the reference.
 * The "_language" block (name, formatLocale) and the "primevue" block (passed
 * to PrimeVue as is) are not looked up in the code.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const localesDir = join(src, "locales");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const listMissingFor = args.includes("--missing")
  ? args[args.indexOf("--missing") + 1]
  : null;

const NOT_IN_CODE = ["_language", "primevue"];

function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (p !== localesDir) walk(p, out);
    } else if (/\.(vue|ts|js|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

const placeholders = (s) =>
  typeof s === "string"
    ? [...s.matchAll(/\{\s*([A-Za-z_][\w]*)\s*\}/g)].map((m) => m[1]).sort()
    : [];

const errors = [];
const warnings = [];

// Languages
const locales = {};
for (const f of readdirSync(localesDir).filter((f) => f.endsWith(".json"))) {
  const code = f.replace(/\.json$/, "");
  try {
    locales[code] = flatten(JSON.parse(readFileSync(join(localesDir, f), "utf8")));
  } catch (e) {
    errors.push(`${f}: invalid JSON (${e.message})`);
  }
}
const en = locales.en;
if (!en) {
  console.error("src/locales/en.json is missing");
  process.exit(1);
}
const inCode = (k) => !NOT_IN_CODE.some((p) => k === p || k.startsWith(p + "."));

// Keys used in the code
const used = new Set();
const dynamicPrefixes = new Set();
const files = walk(src);
const keyCall =
  /(?:\$t|\bt|\$te|\bte|\$tm|\btm|\$rt|\brt)\(\s*(["'`])([^"'`$]+?)\1|keypath=\s*["']([^"']+)["']|keypath=\s*"'([^']+)'"/g;
const dynamicCall = /(?:\$t|\bt|\bte|\$te)\(\s*`([^`$]*)\$\{/g;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(keyCall)) used.add(m[2] ?? m[3] ?? m[4]);
  // Keys kept in data and translated later ($t(option.label)): any quoted
  // string that is exactly a key of en.json counts as a use.
  for (const m of text.matchAll(/["'`]([A-Za-z_][\w-]*(?:\.[\w-]+)+)["'`]/g))
    if (m[1] in en) used.add(m[1]);
  for (const m of text.matchAll(dynamicCall)) {
    if (m[1]) dynamicPrefixes.add(m[1]);
  }
}
const coveredByDynamic = (k) =>
  [...dynamicPrefixes].some((p) => k.startsWith(p));

for (const k of [...used].sort()) {
  if (!/^[A-Za-z_][\w.-]*$/.test(k) || !k.includes(".")) continue; // not a key
  if (!(k in en)) errors.push(`used but not in en.json: ${k}`);
}
for (const k of Object.keys(en).filter(inCode)) {
  if (!used.has(k) && !coveredByDynamic(k))
    errors.push(`in en.json but never used: ${k}`);
}

// Values: vue-i18n special characters
for (const [code, msgs] of Object.entries(locales)) {
  for (const [k, v] of Object.entries(msgs)) {
    if (!inCode(k) || typeof v !== "string") continue;
    const bare = v.replace(/\{'[^']*'\}/g, "");
    if (/[@|]/.test(bare))
      errors.push(`${code}.json ${k}: bare @ or | (write {'@'} / {'|'})`);
  }
}

// Other languages against English
for (const [code, msgs] of Object.entries(locales)) {
  if (code === "en") continue;
  const missing = [];
  for (const k of Object.keys(en)) {
    if (k.startsWith("_language.")) continue;
    if (!(k in msgs)) missing.push(k);
    else if (
      inCode(k) &&
      placeholders(en[k]).join() !== placeholders(msgs[k]).join()
    )
      errors.push(
        `${code}.json ${k}: placeholders {${placeholders(msgs[k])}} differ from English {${placeholders(en[k])}}`,
      );
  }
  for (const k of Object.keys(msgs)) {
    if (!k.startsWith("_language.") && !(k in en))
      errors.push(`${code}.json has a key en.json lacks: ${k}`);
  }
  if (missing.length)
    warnings.push(
      `${code}.json: ${missing.length} of ${Object.keys(en).length} keys untranslated (shown in English)`,
    );
  if (code === listMissingFor) for (const k of missing) console.log(`  missing ${code}: ${k}`);
}

// Hard-coded English left in templates
// Not text: brand names, separators, stub placeholder values in
// strategus/patientPrediction (not real labels).
const allow = new Set([
  "OMOP", "CDM", "OHDSI", "Ares", "ARES", "DuckDB", "SQL", "JSON", "CSV", "ID",
  "&nbsp;·&nbsp;", "Target1", "Target2", "Outcome1", "Outcome2",
]);
const looksLikeCode = (s) => /=>|\)\s*$|}}\s*$/.test(s);
let hardcoded = 0;
for (const file of files.filter((f) => f.endsWith(".vue"))) {
  const text = readFileSync(file, "utf8");
  const tpl = text.match(/<template>([\s\S]*)<\/template>/);
  if (!tpl) continue;
  const body = tpl[1].replace(/<!--[\s\S]*?-->/g, "");
  const lineOf = (i) => text.slice(0, text.indexOf(tpl[1]) + i).split("\n").length;
  const hits = [];
  for (const m of body.matchAll(/>([^<>]*)</g)) {
    const raw = m[1].replace(/\{\{[\s\S]*?\}\}/g, " ").trim();
    if (/[A-Za-z]{2,}/.test(raw) && !allow.has(raw) && !looksLikeCode(raw))
      hits.push([m.index, raw]);
  }
  for (const m of body.matchAll(
    /\s(label|header|title|placeholder|tooltip|summary|detail|empty-message|emptyMessage|aria-label)="([^"]*[A-Za-z]{2,}[^"]*)"/g,
  )) {
    if (!allow.has(m[2])) hits.push([m.index, `${m[1]}="${m[2]}"`]);
  }
  for (const [i, s] of hits) {
    hardcoded++;
    const msg = `${relative(root, file)}:${lineOf(i)} hard-coded: ${s.slice(0, 60)}`;
    (strict ? errors : warnings).push(msg);
  }
}

for (const w of warnings) console.log(`warning: ${w}`);
for (const e of errors) console.log(`error: ${e}`);
console.log(
  `\n${Object.keys(locales).length} languages (${Object.keys(locales).join(", ")}), ` +
    `${Object.keys(en).filter(inCode).length} keys in en.json, ${used.size} used in code, ` +
    `${hardcoded} hard-coded strings, ${errors.length} errors, ${warnings.length} warnings`,
);
process.exit(errors.length ? 1 : 0);
