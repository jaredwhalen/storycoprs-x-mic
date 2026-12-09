/** Shared stills / ids for experiment video cards → chart avatars. */
export const EXPERIMENT_CARD_IDS = ['walls', 'griffin', 'jelks-drew', 'control'] as const;

export type ExperimentCardId = (typeof EXPERIMENT_CARD_IDS)[number];

export const EXPERIMENT_STILLS: Record<ExperimentCardId, string> = {
	walls: '/media/section-8/walls.png',
	griffin: '/media/section-8/griffin.png',
	'jelks-drew': '/media/section-8/jelks-drew.png',
	control: '/media/section-8/control.png'
};

/** Video-card frame strokes (start of morph). */
export const EXPERIMENT_FRAME_COLORS: Record<ExperimentCardId, string> = {
	walls: '#2B627E',
	griffin: '#C83E3B',
	'jelks-drew': '#6B7E54',
	control: '#303E48'
};

/** Chart avatar ring / bar tones (end of morph). */
export const EXPERIMENT_RING_COLORS: Record<ExperimentCardId, string> = {
	walls: '#303E48',
	griffin: '#A42F30',
	'jelks-drew': '#5D6844',
	control: '#B7B2AA'
};

/**
 * Shared framing for bridge clones + chart avatars.
 * Portrait stills keep faces upper-center inside the circle crop.
 */
export const EXPERIMENT_AVATAR_OBJECT_FIT = 'cover' as const;
export const EXPERIMENT_AVATAR_OBJECT_POSITION = 'center 22%' as const;

/** Organic video-card frames (incl. mobile vertical squish) — top-centered crop. */
export const EXPERIMENT_CARD_OBJECT_POSITION = 'center top' as const;

/** Optional per-still overrides when the default crop misses the face. */
export const EXPERIMENT_AVATAR_OBJECT_POSITIONS: Partial<Record<ExperimentCardId, string>> = {
	control: 'center 28%'
};

export function experimentAvatarObjectPosition(id: ExperimentCardId): string {
	return EXPERIMENT_AVATAR_OBJECT_POSITIONS[id] ?? EXPERIMENT_AVATAR_OBJECT_POSITION;
}

export function experimentCardObjectPosition(_id?: ExperimentCardId): string {
	return EXPERIMENT_CARD_OBJECT_POSITION;
}

/** Normalize ArchieML bar ids like `pos-griffin` → `griffin`. */
export function experimentIdFromBar(id: string | undefined): ExperimentCardId | undefined {
	if (!id) return undefined;
	const key = id.replace(/^(pos|access|comfort)-/, '') as ExperimentCardId;
	return (EXPERIMENT_CARD_IDS as readonly string[]).includes(key)
		? key
		: undefined;
}
