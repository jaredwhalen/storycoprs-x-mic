import { loadCopy } from '../../lib/content/loadCopy.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const copy = await loadCopy();
	return {
		copy,
		videos: copy.videos ?? []
	};
};
