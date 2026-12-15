// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	integrations: [
		starlight({
			title: 'FluxPrompt Help Center',
			favicon: '/favicon.ico',
			customCss: ['./src/styles/fluxprompt.css'],
			components: {
				PageTitle: './src/components/PageTitle.astro',
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/withastro/starlight' }],
			sidebar: [
				{ label: 'Onboarding', items: [{ autogenerate: { directory: 'onboarding' } }] },
				{
					label: 'Nodes',
					items: [
						{ slug: 'nodes' },
						{ label: 'Web', collapsed: true, items: [{ autogenerate: { directory: 'nodes/web' } }] },
						{ label: 'Text', collapsed: true, items: [{ autogenerate: { directory: 'nodes/text' } }] },
						{ label: 'Visual', collapsed: true, items: [{ autogenerate: { directory: 'nodes/visual' } }] },
						{ label: 'Functions', collapsed: true, items: [{ autogenerate: { directory: 'nodes/functions' } }] },
						{ label: 'External', collapsed: true, items: [{ autogenerate: { directory: 'nodes/external' } }] },
						{ label: 'Data', collapsed: true, items: [{ autogenerate: { directory: 'nodes/data' } }] },
						{ label: 'Audio', collapsed: true, items: [{ autogenerate: { directory: 'nodes/audio' } }] },
					],
				},
				{ label: 'Agents', items: [{ autogenerate: { directory: 'agents', collapsed: true } }] },
				{ label: 'FluxBots', items: [{ autogenerate: { directory: 'fluxbots' } }] },
				{
					label: 'MCP',
					items: [
						{ slug: 'mcp/overview' },
						{ slug: 'mcp/authentication' },
						{ label: 'Connect', collapsed: true, items: [{ autogenerate: { directory: 'mcp/connect' } }] },
						{ label: 'Tools', collapsed: true, items: [{ autogenerate: { directory: 'mcp/tools' } }] },
						{ slug: 'mcp/troubleshooting' },
						{ slug: 'mcp/changelog' },
					],
				},
				{ label: 'Templates', items: [{ autogenerate: { directory: 'templates', collapsed: true } }] },
				{ label: 'Integrations', items: [{ autogenerate: { directory: 'integrations', collapsed: true } }] },
				{ label: 'API Reference', items: [{ autogenerate: { directory: 'api-reference' } }] },
				{ label: 'Business use cases', items: [{ autogenerate: { directory: 'business-use-cases', collapsed: true } }] },
				{ label: 'Settings', items: [{ autogenerate: { directory: 'settings', collapsed: true } }] },
				{ label: 'Privacy', items: [{ autogenerate: { directory: 'privacy' } }] },
			],
		}),
	],
});
