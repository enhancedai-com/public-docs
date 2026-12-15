import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';

export const getStaticPaths: GetStaticPaths = async () => {
	const docs = await getCollection('docs');
	return docs.map((entry) => ({
		params: { slug: entry.id === 'index' ? undefined : entry.id },
		props: { body: entry.body ?? '' },
	}));
};

export const GET: APIRoute = ({ props }) => {
	return new Response(props.body as string, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	});
};
