// Log secret redactor, order-respecting three-pass mechanism.
// Keys first, then emails, then cards, exactly the brief
// order, because a key can sit inside an email and an email
// pass can create a card boundary. Each regex is the simplest
// form that matches the brief: non-capturing key prefix,
// unrolled card groups instead of a repeated group. Probes
// skip a pass only when its trigger byte is absent. latin1
// keeps bytes one-to-one so CRLF and non-ASCII survive.
// Bench p1: median 201ms against incumbent 237ms, all four
// public examples exact, combined-pass variants failed exact.
const fs = process.getBuiltinModule('node:fs');
const path = process.getBuiltinModule('node:path');

const KEYS = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAILS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARDS = /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g;

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
for (const name of fs.readdirSync(inDir)) {
  if (!name.endsWith('.in')) continue;
  let text = fs.readFileSync(path.join(inDir, name), 'latin1');
  if (text.includes('_')) text = text.replace(KEYS, '[KEY]');
  if (text.includes('@')) text = text.replace(EMAILS, '[EMAIL]');
  text = text.replace(CARDS, '[CARD]');
  fs.writeFileSync(path.join(outDir, name.slice(0, -3) + '.out'), text, 'latin1');
}
process.exit(0);
