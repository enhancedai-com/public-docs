import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve('..', 'docs', 'mcp');
const DST = path.resolve('src', 'content', 'docs', 'mcp');

async function* walk(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			if (entry.name === 'pt-br') continue;
			yield* walk(full);
		} else if (entry.name.endsWith('.mdx')) {
			yield full;
		}
	}
}

function replaceAside(body, tag, type) {
	const re = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'g');
	return body.replace(re, (_m, inner) => `<Aside type="${type}">${inner}</Aside>`);
}

function convertSteps(body) {
	return body.replace(/<Steps>([\s\S]*?)<\/Steps>/g, (_m, inner) => {
		const steps = [];
		const stepRe = /<Step\s+title=(?:"([^"]+)"|{`([^`]+)`}|{'([^']+)'})>([\s\S]*?)<\/Step>/g;
		let m;
		while ((m = stepRe.exec(inner)) !== null) {
			const title = m[1] || m[2] || m[3] || '';
			const stepBody = m[4].trim();
			steps.push({ title, body: stepBody });
		}
		if (steps.length === 0) return `<Steps>${inner}</Steps>`;
		const md = steps
			.map((s, i) => {
				const b = s.body
					.split('\n')
					.map((l) => (l.trim() ? '   ' + l : l))
					.join('\n');
				return `${i + 1}. **${s.title}**\n\n${b}`;
			})
			.join('\n\n');
		return `<Steps>\n\n${md}\n\n</Steps>`;
	});
}

function convertAccordion(body) {
	return body.replace(/<AccordionGroup>([\s\S]*?)<\/AccordionGroup>/g, (_m, inner) => {
		const items = [];
		const re = /<Accordion\s+title=(?:"([^"]+)"|{`([^`]+)`}|{'([^']+)'})\s*>([\s\S]*?)<\/Accordion>/g;
		let m;
		while ((m = re.exec(inner)) !== null) {
			const title = m[1] || m[2] || m[3] || '';
			const b = (m[4] || '').trim();
			items.push(`<details>\n<summary>${title}</summary>\n\n${b}\n\n</details>`);
		}
		return items.join('\n\n');
	});
}

function convertCardGroup(body) {
	return body.replace(/<CardGroup(?:\s+cols=\{?\d+\}?)?\s*>([\s\S]*?)<\/CardGroup>/g, (_m, inner) => {
		const converted = inner.replace(
			/<Card\s+([^>]*?)\/>/g,
			(_m2, attrs) => `<LinkCard ${attrs.replace(/\s*icon="[^"]*"/, '')}/>`,
		).replace(
			/<Card\s+([^>]*?)>([\s\S]*?)<\/Card>/g,
			(_m2, attrs, inner2) => {
				const hasHref = /\shref="/.test(attrs);
				const cleanAttrs = attrs.replace(/\s*icon="[^"]*"/, '');
				if (hasHref) {
					const titleM = /title="([^"]+)"/.exec(cleanAttrs);
					const hrefM = /href="([^"]+)"/.exec(cleanAttrs);
					const desc = inner2.trim().replace(/\n+/g, ' ');
					return `<LinkCard title="${titleM?.[1] ?? ''}" href="${hrefM?.[1] ?? ''}" description="${desc.replace(/"/g, '\\"')}" />`;
				}
				return `<Card ${cleanAttrs}>${inner2}</Card>`;
			},
		);
		return `<CardGrid>${converted}</CardGrid>`;
	});
}

function rewriteLinks(body) {
	// internal /mcp/foo → /mcp/foo/ ; drop trailing anchor stays
	return body.replace(/\]\((\/[a-z][^)#\s]*?)(#[^\s)]+)?\)/gi, (m, p, h) => {
		if (p.endsWith('/')) return m;
		if (/\.[a-z]+$/.test(p)) return m;
		return `](${p}/${h ?? ''})`;
	});
}

function ensureAsideImport(content) {
	const needs = /\<Aside|\<CardGrid|\<LinkCard|\<Card\s|\<Steps|\<Tabs|\<TabItem/.test(content);
	if (!needs) return content;
	const fmM = /^---\n[\s\S]*?\n---\n/.exec(content);
	if (!fmM) return content;
	const used = new Set();
	if (/\<Aside/.test(content)) used.add('Aside');
	if (/\<CardGrid/.test(content)) used.add('CardGrid');
	if (/\<LinkCard/.test(content)) used.add('LinkCard');
	if (/\<Card\s/.test(content)) used.add('Card');
	if (/\<Steps/.test(content)) used.add('Steps');
	if (/\<Tabs/.test(content)) used.add('Tabs');
	if (/\<TabItem/.test(content)) used.add('TabItem');
	const importLine = `import { ${[...used].sort().join(', ')} } from '@astrojs/starlight/components';\n\n`;
	const head = content.slice(0, fmM[0].length);
	const tail = content.slice(fmM[0].length).replace(/^(\s*import\s+\{[^}]*\}\s+from\s+'@astrojs\/starlight\/components'\s*;\s*\n+)/, '');
	return head + '\n' + importLine + tail.replace(/^\n+/, '');
}

function quoteYamlTitleIfNeeded(content) {
	return content.replace(/^(title:\s*)(.*)$/m, (_m, p, rest) => {
		const t = rest.trim();
		if (/^["'].*["']$/.test(t)) return `${p}${t}`;
		if (/[:#@`]/.test(t)) return `${p}"${t.replace(/"/g, '\\"')}"`;
		return `${p}${t}`;
	});
}

for await (const srcFile of walk(SRC)) {
	const rel = path.relative(SRC, srcFile).replace(/\\/g, '/');
	const dstFile = path.join(DST, rel);
	await mkdir(path.dirname(dstFile), { recursive: true });
	let content = await readFile(srcFile, 'utf8');

	content = replaceAside(content, 'Note', 'note');
	content = replaceAside(content, 'Info', 'tip');
	content = replaceAside(content, 'Warning', 'caution');
	content = replaceAside(content, 'Tip', 'tip');
	content = replaceAside(content, 'Danger', 'danger');
	content = convertSteps(content);
	content = convertAccordion(content);
	content = convertCardGroup(content);
	content = content.replace(/<CodeGroup>([\s\S]*?)<\/CodeGroup>/g, (_m, inner) => inner);
	// Mintlify <Tab title="X"> → Starlight <TabItem label="X">
	content = content.replace(/<Tab(\s[^>]*)?>/g, (_m, attrs) => {
		const t = (attrs || '').replace(/\btitle=/, 'label=');
		return `<TabItem${t}>`;
	}).replace(/<\/Tab>/g, '</TabItem>');
	content = rewriteLinks(content);
	content = quoteYamlTitleIfNeeded(content);
	content = ensureAsideImport(content);

	await writeFile(dstFile, content, 'utf8');
	console.log('wrote', rel);
}

console.log('done');
