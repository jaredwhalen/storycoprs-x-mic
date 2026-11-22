import { loadCopy } from '../lib/content/loadCopy.server.ts';
import { loadLayout } from '../lib/content/loadLayout.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [copy, layout] = await Promise.all([loadCopy(), loadLayout()]);
	return { copy, layout };
};
