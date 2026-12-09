import { loadCopy } from '../../lib/content/loadCopy.server.ts';
import { isPlaceholder } from '../../lib/content/text.ts';
import type { VideoItem } from '../../lib/content/types.ts';
import type { PageServerLoad } from './$types';

export type PageVideo = VideoItem & {
	id: string;
	title: string;
	src: string;
};

export const load: PageServerLoad = async () => {
	const copy = await loadCopy();

	const videos: PageVideo[] = (copy.videos ?? [])
		.filter(
			(v): v is VideoItem & { src: string; title: string } =>
				Boolean(v.src) &&
				!isPlaceholder(v.src) &&
				Boolean(v.title?.trim()) &&
				!isPlaceholder(v.title)
		)
		.map((v, i) => ({
			...v,
			id: v.id?.trim() || `video-${i}`,
			title: v.title.trim(),
			src: v.src,
			poster: v.poster || undefined
		}));

	return {
		copy,
		videos,
		videoCount: videos.length
	};
};
