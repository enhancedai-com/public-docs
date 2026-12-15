import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SRC = 'C:/Users/yagov/Downloads/FluxPrompt-Help-Center-completo.md';
const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'docs');

const map = {
	// Nodes / Web
	'websearch': 'nodes/web/web-search.mdx',
	'webamazon': 'nodes/web/web-amazon.mdx',
	'searchtrends': 'nodes/web/web-search.mdx',
	'uscensusdata': 'nodes/web/us-census-data.mdx',
	'secdata': 'nodes/web/sec-data.mdx',
	'webpagescrapper': 'nodes/web/webpage-scrapper.mdx',
	// Nodes / Text
	'aitextgenerator': 'nodes/text/ai-text-generator.mdx',
	'displaybox': 'nodes/text/display-box.mdx',
	'richtextbox': 'nodes/text/rich-text-box.mdx',
	'stickynote': 'nodes/text/sticky-note.mdx',
	'textbox': 'nodes/text/text-box.mdx',
	// Nodes / Visual
	'aiimagegenerator': 'nodes/visual/ai-image-generator.mdx',
	'aiimagereader': 'nodes/visual/ai-image-reader.mdx',
	'aivideogenerator': 'nodes/visual/ai-video-generator.mdx',
	// Nodes / Functions
	'sequencenode': 'nodes/functions/sequence-node.mdx',
	'functions': 'nodes/functions/functions.mdx',
	'decisionpaths': 'nodes/functions/decision-paths.mdx',
	'processcounter': 'nodes/functions/process-counter.mdx',
	'grouping': 'nodes/functions/grouping.mdx',
	'aimodelswitch': 'nodes/functions/ai-model-switch.mdx',
	'scripting': 'nodes/functions/scripting.mdx',
	// Nodes / External
	'apicaller': 'nodes/external/api-caller.mdx',
	'agentcaller': 'nodes/external/agent-caller.mdx',
	'apiconfiguration': 'nodes/external/api-configuration.mdx',
	'datainput': 'nodes/external/data-input.mdx',
	'dataoutput': 'nodes/external/data-output.mdx',
	'agentcreator': 'nodes/external/agent-creator.mdx',
	// Nodes / Data
	'largememory': 'nodes/data/large-memory.mdx',
	'smallmemory': 'nodes/data/small-memory.mdx',
	'agentdatacaller': 'nodes/data/agent-data-caller.mdx',
	'objectcaller': 'nodes/data/object-caller.mdx',
	'pulldata': 'nodes/data/pull-data.mdx',
	'pushdata': 'nodes/data/push-data.mdx',
	'aitextsummarizer': 'nodes/data/ai-text-summarizer.mdx',
	'storeddatacaller': 'nodes/data/stored-data-caller.mdx',
	'sqldatabase': 'nodes/data/sql-database.mdx',
	'filesave': 'nodes/data/file-save.mdx',
	'hubspotcrm': 'nodes/data/hubspot-crm.mdx',
	// Nodes / Audio
	'aivoicegenerator': 'nodes/audio/ai-voice-generator.mdx',
	'aiaudiotranscriber': 'nodes/audio/ai-audio-transcriber.mdx',
	'aimusicgenerator': 'nodes/audio/ai-music-generator.mdx',
	// Agents
	'howtocreateanamazingrfpresponse': 'agents/rfp-response.mdx',
	'howtocreateanagentonfluxpromptsalesemail': 'agents/create-sales-email-agent.mdx',
	'largememorynodewithchat': 'agents/large-memory-with-chat.mdx',
	'agentemailtrigger': 'agents/agent-email-trigger.mdx',
	'howtouseaivoicegenerator': 'agents/ai-voice-generator-guide.mdx',
	'howtocreateanroicalculatorusinginterfaces': 'agents/roi-calculator-interfaces.mdx',
	'generatehtmlgraphs': 'agents/generate-html-graphs.mdx',
	'introtofluxprompt': 'agents/intro-to-fluxprompt.mdx',
	'agentglobalnode': 'agents/agent-global-node.mdx',
	'howtocreateaninterfaceforanagent': 'agents/create-agent-interface.mdx',
	'howtousethenodetoolbarinfluxpromptagents': 'agents/node-toolbar.mdx',
	// Settings
	'profilesettings': 'settings/profile.mdx',
	'aiconfigurations': 'settings/ai-configurations.mdx',
	'orgusers': 'settings/org-users.mdx',
	'tokenusage': 'settings/token-usage.mdx',
	'pricing': 'settings/pricing.mdx',
	'billing': 'settings/billing.mdx',
	'login': 'settings/login.mdx',
	'aimodeladvancedsettings': 'settings/ai-model-advanced.mdx',
	'spaces': 'settings/spaces.mdx',
	// Onboarding
	'fluxprompttour': 'onboarding/fluxprompt-tour.mdx',
	'dashboard': 'onboarding/dashboard.mdx',
	'templates': 'onboarding/templates.mdx',
	'usertips': 'onboarding/user-tips.mdx',
	// Business Use Cases
	'aiagentsefficientproductdocumentation': 'business-use-cases/product-documentation.mdx',
	'aiagentsenhanceclientnewsmonitoring': 'business-use-cases/client-news-monitoring.mdx',
	'aiagentsimprovingsalesleadmanagement': 'business-use-cases/sales-lead-management.mdx',
	'aiagentschanginghowyoudomeetingsummaries': 'business-use-cases/meeting-summaries.mdx',
	'aiagentscraftingacohesivebrandidentity': 'business-use-cases/brand-identity.mdx',
	'aiagentsoptimizingproductlistings': 'business-use-cases/product-listings.mdx',
	'aiagentsstandardizeppcadcreation': 'business-use-cases/ppc-ad-creation.mdx',
	// Integrations
	'apiintegrationwithpipedream': 'integrations/pipedream-api.mdx',
	'clickupemailintegration': 'integrations/clickup-email.mdx',
	'asanaemailintegration': 'integrations/asana-email.mdx',
	'zendeskemailintegration': 'integrations/zendesk-email.mdx',
	'fluxpromptapireference': 'api-reference/fluxprompt-api.mdx',
	// Templates
	'aiagenttemplatefacebookpostwriter': 'templates/facebook-post-writer.mdx',
	'aiagenttemplateanalyzesentimentofcustomerreviews': 'templates/analyze-customer-sentiment.mdx',
	'aiagenttemplatewebsitecontentoptimizer': 'templates/website-content-optimizer.mdx',
	'aiagenttemplatepodcastepisodeoutline': 'templates/podcast-episode-outline.mdx',
	// FluxBots
	'fluxbotscustomaichatcreationguide': 'fluxbots/custom-ai-chat-creation.mdx',
	// Privacy
	'howfluxprompthandlesyourdata': 'privacy/how-fluxprompt-handles-your-data.mdx',
};

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// MDX treats `{` and `<` as JSX openers. Escape them outside fenced code blocks
// and outside inline backticks.
const escapeOutsideCode = (seg) =>
	seg
		.split(/(`[^`\n]*`)/g)
		.map((part) =>
			part.startsWith('`')
				? part
				: part
					.replace(/\{/g, '\\{')
					.replace(/\}/g, '\\}')
					.replace(/<(?![A-Za-z!/>])/g, '\\<'),
		)
		.join('');

const safeForMdx = (text) =>
	text
		.split(/(```[\s\S]*?```)/g)
		.map((seg) => (seg.startsWith('```') ? seg : escapeOutsideCode(seg)))
		.join('');

const raw = await readFile(SRC, 'utf8');
const lines = raw.split(/\r?\n/);

// Collect headings
const headings = [];
for (let i = 0; i < lines.length; i++) {
	const m = /^(#{1,6})\s+(.+?)\s*$/.exec(lines[i]);
	if (m) headings.push({ level: m[1].length, title: m[2], line: i });
}

const ranges = []; // { title, level, start, end, targetSlug }
for (let i = 0; i < headings.length; i++) {
	const h = headings[i];
	if (h.level !== 2 && h.level !== 3) continue;
	const key = norm(h.title);
	const target = map[key];
	if (!target) continue;
	let end = lines.length;
	for (let j = i + 1; j < headings.length; j++) {
		if (headings[j].level <= h.level) { end = headings[j].line; break; }
	}
	ranges.push({ title: h.title, level: h.level, start: h.line + 1, end, target });
}

// Read each stub, keep frontmatter, replace body
let wrote = 0;
const unmatched = Object.keys(map).filter((k) => !ranges.some((r) => norm(r.title) === k));

for (const r of ranges) {
	const file = path.join(DOCS, r.target);
	const current = await readFile(file, 'utf8');
	const fmMatch = /^---\n[\s\S]*?\n---\n?/.exec(current);
	const frontmatter = fmMatch ? fmMatch[0].trimEnd() : '---\ntitle: ""\ndescription: ""\n---';
	const body = lines.slice(r.start, r.end).join('\n').trim();
	const safe = safeForMdx(body);
	await writeFile(file, `${frontmatter}\n\n${safe}\n`, 'utf8');
	wrote++;
}

console.log(`wrote ${wrote} files`);
if (unmatched.length) {
	console.log(`unmatched keys (no heading found): ${unmatched.join(', ')}`);
}
