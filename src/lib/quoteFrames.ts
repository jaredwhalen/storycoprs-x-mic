/**
 * Where copy starts / ends inside the bubble, in rem from each edge.
 * Tweak per SVG until text clears the stroke and marks.
 *
 * - `x0` left  · `y0` top
 * - `x1` right · `y1` bottom
 *
 * Keep x0≈x1 and y0≈y1 for equal padding around the text bbox.
 */
export type QuoteTextBox = {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
};

export type QuoteMarkSpec = {
	/** Path `d` (original Figma coords). */
	d: string;
	/** Cropped viewBox around the marks. */
	viewBox: string;
};

export type QuoteFrameSpec = {
	/** Stretchable outline / underline (scales with the bubble box). Color comes from the bubble. */
	outline: {
		d: string;
		viewBox: string;
	};
	openMarks?: QuoteMarkSpec;
	closeMarks?: QuoteMarkSpec;
	/**
	 * `frame`: outline wraps the bubble (stretch full box).
	 * `underline`: bottom flourish only — box grows with content; marks stay fixed.
	 */
	layout: 'frame' | 'underline';
	/** Tweakable text region — applied as padding around the copy. */
	textBox: QuoteTextBox;
};

/**
 * Shape-only frame registry (no typology / color baked in).
 * Paths inlined from `static/media/figma/quotes/*.svg`.
 * Edit `textBox` per frame to nudge where copy sits.
 */
const FRAMES = {
	organic: {
		layout: 'frame',
		textBox: { x0: 2.75, y0: 2.75, x1: 2.75, y1: 2.75 },
		outline: {
			viewBox: '0 0 428.649 171.301',
			d: 'M113.422 14.9999C177.422 5.99989 273.422 6.99989 348.422 14.9999C397.422 19.9999 425.422 40.9999 426.422 77.9999C429.422 120 402.422 153 356.422 162C281.422 176 162.422 165 88.4224 168C37.4224 170 4.42236 151 2.42236 113C0.422357 88.9999 5.42236 69.9999 19.4224 56.9999'
		},
		openMarks: {
			viewBox: '28 0 70 53',
			d: 'M60.4224 1.00002C42.4224 2.00002 28.4224 14 28.4224 32C28.4224 45 36.4224 52 46.4224 49C56.4224 47 61.4224 35 54.4224 28C50.4224 24 45.4224 24 40.4224 27C41.4224 17 49.4224 10 60.4224 6.00002V1.00002ZM97.4224 1.66498e-05C79.4224 2.00002 65.4224 14 66.4224 32C66.4224 45 75.4224 51 85.4224 48C95.4224 45 98.4224 34 92.4224 27C88.4224 23 83.4224 23 78.4224 26C79.4224 16 87.4224 9.00002 97.4224 5.00002V1.66498e-05Z'
		}
	},
	looped: {
		layout: 'frame',
		textBox: { x0: 2.75, y0: 2.75, x1: 2.75, y1: 2.75 },
		outline: {
			viewBox: '0 0 427.358 168.705',
			d: 'M124.084 14.0004C187.084 8.00036 275.084 6.00036 345.084 15.0004C397.084 21.0004 423.084 44.0004 425.084 79.0004C428.084 113 406.084 137 376.084 149C353.084 159 343.084 151 352.084 141C363.084 130 384.084 139 384.084 153C383.084 168 360.084 169 341.084 164C264.084 152 172.084 172 86.0835 164C32.0835 159 2.08355 139 2.08355 102C1.08355 81.0004 9.08355 64.0004 24.0835 54.0004'
		},
		openMarks: {
			viewBox: '35 0 71 53',
			d: 'M67.0835 2.47655e-05C48.0835 1.00002 35.0835 14 35.0835 32C35.0835 45 44.0835 51 54.0835 48C64.0835 45 68.0835 34 61.0835 27C57.0835 23 52.0835 23 47.0835 26C48.0835 16 56.0835 9.00002 67.0835 5.00002V2.47655e-05ZM105.084 1.00002C86.0835 2.00002 73.0835 15 73.0835 33C74.0835 46 82.0835 52 92.0835 49C102.084 46 106.084 35 99.0835 28C95.0835 24 90.0835 24 85.0835 27C86.0835 17 94.0835 10 105.084 6.00002V1.00002Z'
		}
	},
	underlined: {
		layout: 'underline',
		textBox: { x0: 0.15, y0: 3.5, x1: 0.5, y1: 2.75 },
		outline: {
			viewBox: '0 0 426.001 48',
			d: 'M2.00035 35C67.0004 23 130 50 201 39C260 30 295 28 332 37C359 44 388 39 391 26C394 12 372 8 366 20C357 40 391 56 424 39'
		},
		openMarks: {
			viewBox: '15 0 83 62',
			d: 'M53.0004 2C31.0004 4 15.0004 18 15.0004 39C15.0004 54 25.0004 61 36.0004 57C48.0004 54 53.0004 41 45.0004 33C41.0004 28 35.0004 29 29.0004 32C31.0004 20 40.0004 12 53.0004 8V2ZM97.0004 0C75.0004 2 59.0004 16 59.0004 37C59.0004 52 69.0004 59 80.0004 55C92.0004 52 97.0004 39 89.0004 31C85.0004 26 79.0004 27 73.0004 30C75.0004 18 84.0004 10 97.0004 6V0Z'
		}
	},
	bracket: {
		layout: 'frame',
		textBox: { x0: 2.75, y0: 2.75, x1: 3.25, y1: 3.25 },
		outline: {
			viewBox: '0 0 424.344 165',
			d: 'M17.3445 52C4.34446 69 -0.655541 88 3.34446 110C9.34446 147 40.3445 163 86.3445 161C168.344 157 259.344 169 343.344 157'
		},
		openMarks: {
			viewBox: '25 0 72 55',
			d: 'M58.3445 2C39.3445 3 25.3445 16 26.3445 35C26.3445 48 35.3445 54 45.3445 51C55.3445 48 59.3445 37 52.3445 30C48.3445 26 43.3445 26 38.3445 29C39.3445 18 47.3445 11 58.3445 7V2ZM96.3445 0C77.3445 1 63.3445 14 64.3445 33C64.3445 46 73.3445 52 83.3445 49C93.3445 46 97.3445 35 90.3445 28C86.3445 24 81.3445 24 76.3445 27C77.3445 16 85.3445 9 96.3445 5V0Z'
		},
		closeMarks: {
			viewBox: '353 110 72 56',
			d: 'M354.344 165C373.344 164 386.344 151 386.344 133C386.344 120 377.344 114 367.344 117C357.344 120 353.344 131 360.344 138C364.344 142 369.344 142 374.344 139C373.344 149 365.344 156 354.344 160V165ZM392.344 162C411.344 161 424.344 148 424.344 130C423.344 117 415.344 111 405.344 114C395.344 117 391.344 128 398.344 135C402.344 139 407.344 139 412.344 136C411.344 146 403.344 153 392.344 157V162Z'
		}
	},
	rounded: {
		layout: 'frame',
		textBox: { x0: 2.75, y0: 2.75, x1: 3.25, y1: 3.25 },
		outline: {
			viewBox: '0 0 429.082 167.456',
			d: 'M313.037 159.456C243.037 162.456 147.037 156.456 63.0375 160.456C23.0375 162.456 5.03746 147.456 4.03746 118.456L2.03746 48.4562C1.03746 16.4562 20.0375 4.45615 54.0375 4.45615C144.037 5.45615 248.037 -1.54385 345.037 4.45615C402.037 7.45615 427.037 15.4562 426.037 48.4562C424.037 71.4562 430.037 91.4562 425.037 113.456'
		},
		closeMarks: {
			viewBox: '330 114 72 54',
			d: 'M331.037 167.456C350.037 166.456 363.037 153.456 363.037 135.456C363.037 122.456 354.037 116.456 344.037 119.456C334.037 122.456 330.037 133.456 337.037 140.456C341.037 144.456 346.037 144.456 351.037 141.456C350.037 151.456 342.037 158.456 331.037 162.456V167.456ZM369.037 166.456C388.037 165.456 401.037 152.456 401.037 134.456C400.037 121.456 392.037 115.456 382.037 118.456C372.037 121.456 368.037 132.456 375.037 139.456C379.037 143.456 384.037 143.456 389.037 140.456C388.037 150.456 380.037 157.456 369.037 161.456V166.456Z'
		}
	}
} as const satisfies Record<string, QuoteFrameSpec>;

export type QuoteFrameId = keyof typeof FRAMES;

/** All frame shapes, cycled for variety (order is stable). */
export const QUOTE_FRAME_IDS = Object.keys(FRAMES) as QuoteFrameId[];

export function quoteFrameSpec(id: QuoteFrameId): QuoteFrameSpec {
	return FRAMES[id];
}

/** Pick a frame by list index (stable variety; not tied to typology). */
export function quoteFrameFor(index = 0): QuoteFrameId {
	return QUOTE_FRAME_IDS[Math.abs(index) % QUOTE_FRAME_IDS.length]!;
}
