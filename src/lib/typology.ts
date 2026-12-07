export type TypologyId =
	| 'dismissive'
	| 'reluctant'
	| 'uncertain'
	| 'open'
	| 'obstructed'
	| 'eager';

const ACCENTS: Record<TypologyId, string> = {
	dismissive: 'var(--type-dismissive)',
	reluctant: 'var(--type-reluctant)',
	uncertain: 'var(--type-uncertain)',
	open: 'var(--type-open)',
	obstructed: 'var(--type-obstructed)',
	eager: 'var(--type-eager)'
};

/** CSS color value for a typology id; falls back to charcoal. */
export function typologyAccent(id: string | undefined): string {
	if (id && id in ACCENTS) return ACCENTS[id as TypologyId];
	return 'var(--color-charcoal)';
}

/** Typology segment embedded in a quote attribution ("… · Uncertain"). */
export function typologyFromSegment(segment: string | undefined): TypologyId | undefined {
	const key = segment?.trim().toLowerCase();
	if (key && key in ACCENTS) return key as TypologyId;
	return undefined;
}
