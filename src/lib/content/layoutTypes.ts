/** Presentation layout shapes for local `src/content/layout.json` (not ArchieML). */

export type StageMode = 'flow' | 'media';

export type PanelTone = 'cream' | 'ink' | 'glass' | 'transparent';
export type PanelAlign = 'center' | 'left' | 'right';
export type PanelWidth = 'default' | 'narrow' | 'wide';

export type MediaKind = 'video' | 'bg' | 'image';
export type MediaTone = 'stone' | 'olive' | 'oxblood' | 'charcoal';
export type MediaOverlay = 'dark' | 'cream' | 'none';

export type AccentWash = 'stat' | 'pair' | 'chart';

export type SquiggleVariant =
	| 'loop-right'
	| 'loop-left'
	| 'wave'
	| 'double-loop'
	| 'wave-soft'
	| 'spiral'
	| 'meander'
	| 'ribbon';

export type SquiggleTone = 'olive' | 'oxblood' | 'charcoal';

export type Treatment = 'stage' | 'chapter';

export type StageLayout = {
	height?: string;
	mode?: StageMode;
};

export type PanelLayout = {
	tone?: PanelTone;
	align?: PanelAlign;
	width?: PanelWidth;
};

export type MediaLayout = {
	kind?: MediaKind;
	tone?: MediaTone;
	overlay?: MediaOverlay;
	blend?: boolean;
	/** Site-root path under `static/` for video/image src. */
	src?: string;
	/** Optional WebM (or alt) source for video. */
	srcWebm?: string;
	/** Poster still path under `static/`. */
	poster?: string;
};

export type ChartLayout = {
	scrollTied?: boolean;
};

export type SquiggleLayout = {
	/** Explicit flourish; if omitted, SquiggleDivider cycles by index. */
	variant?: SquiggleVariant;
	/** Cycle seed; page falls back to section index when omitted. */
	index?: number;
	tone?: SquiggleTone;
};

export type SectionLayoutConfig = {
	treatment?: Treatment;
	/** Show a squiggle divider before this section. */
	squiggleBefore?: boolean;
	squiggle?: SquiggleLayout;
	stage?: StageLayout;
	/** Extra class on ScrollyStage (e.g. stage--stat). */
	stageClass?: string;
	/** Soft radial wash behind flow stages. */
	accent?: AccentWash | null;
	media?: MediaLayout | null;
	panel?: PanelLayout;
	chart?: ChartLayout;
	/** Apply on-media title/copy/source classes. */
	textOnMedia?: boolean;
};

export type SiteLayout = {
	defaults?: SectionLayoutConfig;
	sections?: Record<string, SectionLayoutConfig>;
};

/** Fully resolved presentation for one section after merge + role fallbacks. */
export type ResolvedSectionLayout = {
	treatment: Treatment;
	squiggleBefore: boolean;
	squiggle: SquiggleLayout;
	stage: {
		height: string;
		mode: StageMode;
	};
	stageClass: string;
	accent: AccentWash | null;
	media: {
		kind: MediaKind;
		tone: MediaTone;
		overlay: MediaOverlay;
		blend: boolean;
		src: string;
		srcWebm: string;
		poster: string;
	} | null;
	panel: {
		tone: PanelTone;
		align: PanelAlign;
		width: PanelWidth;
	};
	chart: {
		scrollTied: boolean;
	};
	textOnMedia: boolean;
};

type SectionLike = {
	slug?: string;
	role?: string;
	background?: boolean | string;
};

const BUILTIN_DEFAULTS: ResolvedSectionLayout = {
	treatment: 'chapter',
	squiggleBefore: true,
	squiggle: {},
	stage: { height: '150svh', mode: 'flow' },
	stageClass: '',
	accent: null,
	media: null,
	panel: { tone: 'transparent', align: 'center', width: 'wide' },
	chart: { scrollTied: true },
	textOnMedia: false
};

function truthy(value: unknown): boolean {
	if (typeof value === 'boolean') return value;
	if (typeof value === 'string') {
		const v = value.trim().toLowerCase();
		return v === 'true' || v === 'yes' || v === '1';
	}
	return Boolean(value);
}

/** Light role-based presentation when a slug is missing from layout.json. */
function roleFallback(section: SectionLike): SectionLayoutConfig {
	const role = section.role;
	const hasBg = truthy(section.background);

	switch (role) {
		case 'hero':
			return {
				treatment: 'stage',
				squiggleBefore: false,
				stage: { height: '150svh', mode: 'media' },
				media: { kind: 'video', tone: 'charcoal', overlay: 'dark', blend: true },
				panel: { tone: 'transparent', align: 'left', width: 'wide' },
				textOnMedia: true
			};
		case 'stat':
			return {
				treatment: 'stage',
				stage: { height: '150svh', mode: 'flow' },
				stageClass: 'stage--stat',
				accent: 'stat',
				panel: { tone: 'transparent', align: 'center', width: 'narrow' }
			};
		case 'stats_pair':
			return {
				treatment: 'stage',
				stage: { height: '150svh', mode: 'flow' },
				stageClass: 'stage--pair',
				accent: 'pair',
				panel: { tone: 'transparent', align: 'center', width: 'wide' }
			};
		case 'chart':
			return {
				treatment: 'stage',
				stage: { height: '160svh', mode: 'flow' },
				stageClass: 'stage--chart',
				accent: 'chart',
				panel: { tone: 'transparent', align: 'center', width: 'wide' },
				chart: { scrollTied: true }
			};
		case 'quotes':
		case 'quote_feature':
			if (hasBg) {
				return {
					treatment: 'stage',
					stage: { height: '180svh', mode: 'media' },
					stageClass: 'stage--quote-bg',
					media: {
						kind: 'bg',
						tone: role === 'quote_feature' ? 'olive' : 'oxblood',
						overlay: 'dark',
						blend: true
					},
					panel: { tone: 'transparent', align: 'center', width: 'wide' },
					textOnMedia: true
				};
			}
			return { treatment: 'chapter' };
		case 'close':
			return {
				treatment: 'stage',
				stage: { height: '150svh', mode: 'media' },
				stageClass: 'stage--close',
				media: { kind: 'bg', tone: 'oxblood', overlay: 'dark', blend: true },
				panel: { tone: 'transparent', align: 'center', width: 'narrow' },
				textOnMedia: true
			};
		default:
			return { treatment: 'chapter' };
	}
}

function mergeStage(
	base: ResolvedSectionLayout['stage'],
	override?: StageLayout
): ResolvedSectionLayout['stage'] {
	if (!override) return base;
	return {
		height: override.height ?? base.height,
		mode: override.mode ?? base.mode
	};
}

function mergePanel(
	base: ResolvedSectionLayout['panel'],
	override?: PanelLayout
): ResolvedSectionLayout['panel'] {
	if (!override) return base;
	return {
		tone: override.tone ?? base.tone,
		align: override.align ?? base.align,
		width: override.width ?? base.width
	};
}

function mergeChart(
	base: ResolvedSectionLayout['chart'],
	override?: ChartLayout
): ResolvedSectionLayout['chart'] {
	if (!override) return base;
	return {
		scrollTied: override.scrollTied ?? base.scrollTied
	};
}

function mergeMedia(
	base: ResolvedSectionLayout['media'],
	override?: MediaLayout | null
): ResolvedSectionLayout['media'] {
	if (override === null) return null;
	if (!override) return base;
	const seed = base ?? {
		kind: 'bg' as const,
		tone: 'charcoal' as const,
		overlay: 'dark' as const,
		blend: true,
		src: '',
		srcWebm: '',
		poster: ''
	};
	return {
		kind: override.kind ?? seed.kind,
		tone: override.tone ?? seed.tone,
		overlay: override.overlay ?? seed.overlay,
		blend: override.blend ?? seed.blend,
		src: override.src ?? seed.src ?? '',
		srcWebm: override.srcWebm ?? seed.srcWebm ?? '',
		poster: override.poster ?? seed.poster ?? ''
	};
}

function applyPartial(
	base: ResolvedSectionLayout,
	partial?: SectionLayoutConfig
): ResolvedSectionLayout {
	if (!partial) return base;
	return {
		treatment: partial.treatment ?? base.treatment,
		squiggleBefore: partial.squiggleBefore ?? base.squiggleBefore,
		squiggle: { ...base.squiggle, ...(partial.squiggle ?? {}) },
		stage: mergeStage(base.stage, partial.stage),
		stageClass: partial.stageClass ?? base.stageClass,
		accent: partial.accent !== undefined ? partial.accent : base.accent,
		media: mergeMedia(base.media, partial.media),
		panel: mergePanel(base.panel, partial.panel),
		chart: mergeChart(base.chart, partial.chart),
		textOnMedia: partial.textOnMedia ?? base.textOnMedia
	};
}

/**
 * Merge builtin defaults → layout.defaults → role fallback (if slug missing) →
 * layout.sections[slug].
 */
export function resolveSectionLayout(
	layout: SiteLayout | null | undefined,
	section: SectionLike
): ResolvedSectionLayout {
	const slug = section.slug?.trim();
	const bySlug = slug ? layout?.sections?.[slug] : undefined;

	let resolved = applyPartial(BUILTIN_DEFAULTS, layout?.defaults);

	if (!bySlug) {
		resolved = applyPartial(resolved, roleFallback(section));
	}

	resolved = applyPartial(resolved, bySlug);
	return resolved;
}
