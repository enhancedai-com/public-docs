import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DOCS = path.resolve('src', 'content', 'docs');
const SKIP_PATHS = ['guides', 'reference'];
const SKIP_FILES = ['index.mdx'];

async function* walk(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			if (SKIP_PATHS.includes(entry.name)) continue;
			yield* walk(full);
		} else if (entry.name.endsWith('.mdx') && !SKIP_FILES.includes(entry.name)) {
			yield full;
		}
	}
}

function fixBody(body) {
	let b = body;

	// 1. Drop a leading `> Fonte: ...` blockquote line if it starts the body
	b = b.replace(/^\s*>[\t ]*Fonte:\s*\S+[\t ]*\r?\n+/i, '');

	// 2. Shift heading depth: ##### → ###, #### → ##
	b = b.replace(/^#####[\t ]+/gm, '### ').replace(/^####[\t ]+/gm, '## ');

	// 3. "**Term** : desc"  →  "- **Term** — desc" (also inside existing bullets)
	b = b.replace(/^(- )?\*\*([^*\n]+?)\*\*[\t ]*:[\t ]+(.+)$/gm, '- **$2** — $3');

	// 4. Drop orphan H2 — a `## X` with no non-blank body before the next H1/H2
	const lines = b.split(/\r?\n/);
	const kept = [];
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (/^##[\t ]+\S/.test(line)) {
			let hasContent = false;
			for (let j = i + 1; j < lines.length; j++) {
				if (/^#{1,2}[\t ]+\S/.test(lines[j])) break;
				if (lines[j].trim() !== '') { hasContent = true; break; }
			}
			if (!hasContent) continue;
		}
		kept.push(line);
	}
	b = kept.join('\n');

	// 5. Collapse 3+ consecutive blank lines to 2
	b = b.replace(/\n{3,}/g, '\n\n');

	// 6. Tight bullet runs: remove blank line between adjacent `- **` bullets
	b = b.replace(/^(- \*\*[^\n]+)\n\n(?=- \*\*)/gm, '$1\n');

	return b.trim() + '\n';
}

function fixFile(raw) {
	const m = /^(---\r?\n[\s\S]*?\r?\n---\r?\n)([\s\S]*)$/.exec(raw);
	if (!m) return raw;
	const [, fm, body] = m;
	return fm + '\n' + fixBody(body);
}

let touched = 0;
for await (const file of walk(DOCS)) {
	const raw = await readFile(file, 'utf8');
	const next = fixFile(raw);
	if (next !== raw) { await writeFile(file, next, 'utf8'); touched++; }
}
console.log(`style-fixed ${touched} files`);
