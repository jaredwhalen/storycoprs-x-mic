import type { Section } from '#lib/content/types.ts';
import type { DecorName } from './Decor.svelte';

/** Common props every report slide receives from the page loop. */
export type SlideProps = {
	section: Section;
	height: string;
	divider?: DecorName;
};

export type HeroMedia = {
	mp4: string;
	webm: string;
	poster: string;
};
