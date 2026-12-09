<script lang="ts" module>
	/** Path data inlined from static/media/figma/decor/*.svg (cream stroke flourishes). */
	const SHAPES = {
		corner: {
			viewBox: '0 0 306.643 142.13',
			width: 306.643,
			height: 142.13,
			d: 'M302.001 2.00054C310.001 23.0005 297.001 39.0005 300.001 60.0005C303.001 77.0005 307.001 93.0005 298.001 105.001C287.001 120.001 273.001 111.001 279.001 100.001C287.001 86.0005 306.001 110.001 293.001 122.001C284.001 131.001 270.001 128.001 262.001 119.001C250.001 104.001 242.001 118.001 251.001 129.001C263.001 146.001 238.001 140.001 217.001 134.001C193.001 127.001 169.001 129.001 144.001 135.001C119.001 141.001 92.0005 141.001 67.0005 134.001C42.0005 127.001 23.0005 130.001 2.00054 137.001'
		},
		/** Top-left ┌ frame (from corner-upper-left-olive) — horizontal top + vertical left. */
		cornerFrame: {
			viewBox: '0 0 306.226 155.047',
			width: 306.226,
			height: 155.047,
			d: 'M304.226 18.0463C273.226 11.0463 242.226 12.0463 211.226 18.0463C180.226 24.0463 149.226 25.0463 118.226 18.0463C88.226 11.0463 62.226 12.0463 44.226 19.0463C28.226 26.0463 10.226 28.0463 5.22602 15.0463C-0.773982 -0.953735 24.226 -2.95374 29.226 13.0463C35.226 31.0463 4.22602 38.0463 2.22602 62.0463C0.226018 83.0463 12.226 100.046 8.22602 120.046C6.22602 133.046 2.22602 143.046 4.22602 153.046'
		},
		divider: {
			viewBox: '0 0 1084 85.5525',
			width: 1084,
			height: 85.5525,
			d: 'M2.00047 72.1252C67.0005 56.1252 132 58.1252 194 72.1252C256 86.1252 319 87.1252 382 72.1252C445 57.1252 500 57.1252 561 71.1252C596 79.1252 632 81.1252 652 70.1252C672 59.1252 673 29.1252 660 23.1252C646 16.1252 639 47.1252 652 65.1252C669 87.1252 743 84.1252 798 71.1252C823 65.1252 849 63.1252 868 68.1252C892 74.1252 894 16.1252 876 4.12515C858 -8.87485 844 41.1252 861 63.1252C883 90.1252 994 88.1252 1082 70.1252'
		},
		/** Section 16 — charcoal top-right flourish (exact Figma path). */
		ctrCorner: {
			viewBox: '0 0 346 143',
			width: 346,
			height: 143,
			d: 'M341.014 140.129C350.054 119.129 335.364 103.129 338.754 82.1289C342.144 65.1289 346.664 49.1289 336.494 37.1289C324.063 22.1289 308.243 31.1289 315.023 42.1289C324.063 56.1289 345.534 32.1289 330.844 20.1289C320.673 11.1289 304.853 14.1289 295.812 23.1289C282.252 38.1289 273.211 24.1289 283.382 13.1289C296.942 -3.87107 268.691 2.12893 244.96 8.12893C217.839 15.1289 190.718 13.1289 162.467 7.12892C134.216 1.12892 103.705 1.12892 75.4534 8.12891C47.2023 15.1289 25.7314 12.1289 2.0005 5.12891'
		},
		/** Section 16 — oxblood bottom wave; path starts off-canvas left. */
		ctrDivider: {
			viewBox: '0 0 886 86',
			width: 886,
			height: 86,
			d: 'M-196 72.125C-131 56.125 -66 58.125 -4 72.125C58 86.125 121 87.125 184 72.125C247 57.125 302 57.125 363 71.125C398 79.125 434 81.125 454 70.125C474 59.125 475 29.125 462 23.125C448 16.125 441 47.125 454 65.125C471 87.125 545 84.125 600 71.125C625 65.125 651 63.125 670 68.125C694 74.125 696 16.125 678 4.12504C660 -8.87496 646 41.125 663 63.125C685 90.125 796 88.125 884 70.125'
		},
		/** Section 2 — oxblood spiral. */
		statSpiral: {
			viewBox: '0 0 278 151',
			width: 278,
			height: 151,
			d: 'M161.748 56.3563C134.748 90.3563 87.7479 92.3563 73.7479 60.3563C56.7479 22.3563 108.748 -6.64368 157.748 4.35632C221.748 18.3563 222.748 78.3563 176.748 108.356C133.748 136.356 56.7479 129.356 14.7479 105.356C-11.2521 90.3563 5.74795 75.3563 36.7479 90.3563C84.7479 113.356 134.748 153.356 200.748 148.356C274.748 143.356 296.748 93.3563 356.748 96.3563C394.748 98.3563 413.748 120.356 441.748 123.356'
		},
		/** Section 2 — olive wave (bottom-left). */
		statWave: {
			viewBox: '0 0 338 181',
			width: 338,
			height: 181,
			d: 'M335.487 2.70447C279.487 -4.29553 223.487 42.7045 162.487 61.7045C95.4875 82.7045 6.48747 28.7045 -47.5125 48.7045C-102.513 69.7045 -68.5125 131.704 -2.51253 121.704C68.4875 110.704 141.487 71.7045 195.487 91.7045C252.487 112.704 212.487 157.704 138.487 169.704C80.4875 179.704 34.4875 155.704 -24.5125 178.704'
		},
		/** Section 4 — navy top wave divider. */
		waveTop: {
			viewBox: '0 0 1084 26.5',
			width: 1084,
			height: 26.5,
			d: 'M2.00054 13.25C47.0005 -1.75 92.0005 -1.75 137.001 13.25C182.001 28.25 227.001 28.25 272.001 13.25C317.001 -1.75 362.001 -1.75 407.001 13.25C452.001 28.25 497.001 28.25 542.001 13.25C587.001 -1.75 632.001 -1.75 677.001 13.25C722.001 28.25 767.001 28.25 812.001 13.25C857.001 -1.75 902.001 -1.75 947.001 13.25C992.001 28.25 1037 28.25 1082 13.25'
		},
		/** Section 5 — olive single-teardrop divider. */
		singleTeardrop: {
			viewBox: '0 0 1084 85.2724',
			width: 1084,
			height: 85.2724,
			d: 'M2.00052 71.0099C57.0005 55.0099 114.001 55.0099 177.001 71.0099C240.001 87.0099 292.001 87.0099 352.001 71.0099C412.001 55.0099 467.001 55.0099 532.001 71.0099C597.001 87.0099 654.001 87.0099 717.001 73.0099C737.001 68.0099 756.001 65.0099 768.001 68.0099C790.001 74.0099 789.001 20.0099 771.001 5.00993C752.001 -10.9901 742.001 41.0099 760.001 62.0099C777.001 82.0099 825.001 88.0099 882.001 72.0099C939.001 56.0099 1002 56.0099 1082 71.0099'
		},
		/** Section 6 — top-left navy serpentine. */
		belongTl: {
			viewBox: '0 0 321 322',
			width: 321,
			height: 322,
			d: 'M302.339 -51C245.301 -2.943 50.8536 -10.6321 11.9641 50.8808C-32.1106 122.005 297.153 91.2487 317.894 164.295C333.45 221.964 180.485 256.565 133.818 212.352C89.743 168.14 188.263 143.15 216.782 187.363C253.079 248.876 136.41 298.855 -71 320'
		},
		/** Section 6 — bottom-right olive loop. */
		belongBr: {
			viewBox: '0 0 367 146',
			width: 367,
			height: 146,
			d: 'M2.00049 162C58.0005 175 96.0005 131 138 105C194 70.0005 271 13.0005 322 30.0005C375 48.0005 295 108 235 117C187 124 160 105 181 76.0005C208 39.0005 275 63.0005 321 51.0005C366 39.0005 387 10.0005 437 2.00049'
		},
		/** Section 7 — top-left oxblood spiral. */
		methodsTl: {
			viewBox: '0 0 468 150',
			width: 468,
			height: 150,
			d: 'M120.256 38.4349C86.9167 78.7388 28.8812 81.1097 11.594 43.1765C-9.3976 -1.86911 54.8119 -36.246 115.317 -23.2065C194.344 -6.61075 195.579 64.5139 138.778 100.076C85.6819 133.268 -9.3976 124.97 -61.2592 96.52C-93.3639 78.7388 -72.3723 60.9577 -34.0936 78.7388C25.1768 106.003 86.9167 153.42 168.413 147.493C259.789 141.566 286.954 82.2951 361.042 85.8513C407.964 88.2221 431.426 114.301 466 117.857'
		},
		/** Section 7 — mid-right navy serpentine. */
		methodsTr: {
			viewBox: '0 0 310 244',
			width: 310,
			height: 244,
			d: 'M371.879 16.9121C319.421 39.8118 221.181 -24.2965 171.907 15.1457C115.402 61.0153 302.325 133.285 278.867 199.993C259.92 252.414 163.537 235.677 159.866 185.172C157.553 135.437 220.9 143.975 215.065 189.092C205.175 250.858 120.58 257.646 2.00057 213.589'
		},
		/** Section 9 — top-left olive meander. */
		positiveTl: {
			viewBox: '0 0 436 428',
			width: 436,
			height: 428,
			d: 'M-12.4479 414.844C55.3297 360.671 280.29 376.512 327.524 305.968C381.106 224.369 -1.38246 248.724 -22.8093 162.594C-38.777 94.6258 139.637 59.564 192.121 112.897C241.601 166.139 126.594 191.883 95.1324 139.189C55.2766 65.9952 192.194 11.6756 433.195 -5.73626'
		},

		/*
		 * Mobile SquiggleDivider-only crops — padded so strokes aren’t clipped.
		 * Desktop flourishes keep the originals above.
		 */
		dividerMobile: {
			viewBox: '0 -14 1084 108',
			width: 1084,
			height: 108,
			d: 'M2.00047 72.1252C67.0005 56.1252 132 58.1252 194 72.1252C256 86.1252 319 87.1252 382 72.1252C445 57.1252 500 57.1252 561 71.1252C596 79.1252 632 81.1252 652 70.1252C672 59.1252 673 29.1252 660 23.1252C646 16.1252 639 47.1252 652 65.1252C669 87.1252 743 84.1252 798 71.1252C823 65.1252 849 63.1252 868 68.1252C892 74.1252 894 16.1252 876 4.12515C858 -8.87485 844 41.1252 861 63.1252C883 90.1252 994 88.1252 1082 70.1252'
		},
		ctrDividerMobile: {
			viewBox: '-200 -14 1088 110',
			width: 1088,
			height: 110,
			d: 'M-196 72.125C-131 56.125 -66 58.125 -4 72.125C58 86.125 121 87.125 184 72.125C247 57.125 302 57.125 363 71.125C398 79.125 434 81.125 454 70.125C474 59.125 475 29.125 462 23.125C448 16.125 441 47.125 454 65.125C471 87.125 545 84.125 600 71.125C625 65.125 651 63.125 670 68.125C694 74.125 696 16.125 678 4.12504C660 -8.87496 646 41.125 663 63.125C685 90.125 796 88.125 884 70.125'
		},
		statWaveMobile: {
			viewBox: '-110 -12 460 200',
			width: 460,
			height: 200,
			d: 'M335.487 2.70447C279.487 -4.29553 223.487 42.7045 162.487 61.7045C95.4875 82.7045 6.48747 28.7045 -47.5125 48.7045C-102.513 69.7045 -68.5125 131.704 -2.51253 121.704C68.4875 110.704 141.487 71.7045 195.487 91.7045C252.487 112.704 212.487 157.704 138.487 169.704C80.4875 179.704 34.4875 155.704 -24.5125 178.704'
		},
		waveTopMobile: {
			viewBox: '0 -6 1084 36',
			width: 1084,
			height: 36,
			d: 'M2.00054 13.25C47.0005 -1.75 92.0005 -1.75 137.001 13.25C182.001 28.25 227.001 28.25 272.001 13.25C317.001 -1.75 362.001 -1.75 407.001 13.25C452.001 28.25 497.001 28.25 542.001 13.25C587.001 -1.75 632.001 -1.75 677.001 13.25C722.001 28.25 767.001 28.25 812.001 13.25C857.001 -1.75 902.001 -1.75 947.001 13.25C992.001 28.25 1037 28.25 1082 13.25'
		},
		singleTeardropMobile: {
			viewBox: '0 -16 1084 110',
			width: 1084,
			height: 110,
			d: 'M2.00052 71.0099C57.0005 55.0099 114.001 55.0099 177.001 71.0099C240.001 87.0099 292.001 87.0099 352.001 71.0099C412.001 55.0099 467.001 55.0099 532.001 71.0099C597.001 87.0099 654.001 87.0099 717.001 73.0099C737.001 68.0099 756.001 65.0099 768.001 68.0099C790.001 74.0099 789.001 20.0099 771.001 5.00993C752.001 -10.9901 742.001 41.0099 760.001 62.0099C777.001 82.0099 825.001 88.0099 882.001 72.0099C939.001 56.0099 1002 56.0099 1082 71.0099'
		},
		methodsTlMobile: {
			viewBox: '-100 -50 580 220',
			width: 580,
			height: 220,
			d: 'M120.256 38.4349C86.9167 78.7388 28.8812 81.1097 11.594 43.1765C-9.3976 -1.86911 54.8119 -36.246 115.317 -23.2065C194.344 -6.61075 195.579 64.5139 138.778 100.076C85.6819 133.268 -9.3976 124.97 -61.2592 96.52C-93.3639 78.7388 -72.3723 60.9577 -34.0936 78.7388C25.1768 106.003 86.9167 153.42 168.413 147.493C259.789 141.566 286.954 82.2951 361.042 85.8513C407.964 88.2221 431.426 114.301 466 117.857'
		},
		meander: {
			viewBox: '-8 -10 644 128',
			width: 644,
			height: 128,
			d: 'M625.399 81.0564C544.554 68.4194 555.307 14.2198 452.192 7.46714C332.975 -0.0944673 387.855 88.8457 266.124 99.3091C170.012 107.344 110.604 67.3417 183.917 51.5873C257.259 36.5489 300.036 62.1376 226.528 72.8798C124.22 86.8916 39.5267 57.9109 2.00025 2.00037'
		}
	} as const;

	export type SquiggleShape = keyof typeof SHAPES;
	export type SquiggleDrive = 'instant' | 'progress';
</script>

<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import type { ClassValue } from 'svelte/elements';

	/** Classic full-bleed divider viewBox width + stroke — reference for matched weight. */
	const STROKE_REF_WIDTH = 1084;
	const STROKE_REF = 4;
	/** Slightly heavier than flourish artwork when `matchStroke` (section dividers). */
	const STROKE_MATCH_REF = 5.5;

	let {
		shape,
		drive = 'instant',
		delay = 0,
		duration = 1.2,
		/** Progress window mapped from ancestor `--p` (0→1). Only used when `drive="progress"`. */
		from = 0,
		to = 1,
		width,
		height,
		flip = false,
		rotate = 0,
		stretch = false,
		stroke = '#f5f0e8',
		/**
		 * Scale stroke by viewBox width so shapes rendered at the same CSS size
		 * share one visual weight (dividers). Leave off for hero/flourish artwork.
		 */
		matchStroke = false,
		class: className
	}: {
		shape: SquiggleShape;
		/**
		 * `instant`: CSS keyframe draw-in on mount (hero).
		 * `progress`: stroke length tracks scroll `--p` via `--draw`.
		 */
		drive?: SquiggleDrive;
		/** Seconds before the stroke starts drawing (`instant` only). */
		delay?: number;
		/** Seconds the draw-in takes (`instant` only). */
		duration?: number;
		/** `--p` value where the stroke is fully hidden (`progress`). */
		from?: number;
		/** `--p` value where the stroke is fully drawn (`progress`). */
		to?: number;
		/** CSS width; height follows the aspect ratio unless `height`/`stretch` set. */
		width?: string;
		/** Optional CSS height (pair with `stretch` to flatten like Figma containers). */
		height?: string;
		/** Mirror horizontally. */
		flip?: boolean;
		/** Degrees clockwise (Figma hero corner uses 180). */
		rotate?: number;
		/** Ignore native aspect; stretch path into width×height box. */
		stretch?: boolean;
		/** Stroke color (defaults to cream for hero / dark panels). */
		stroke?: string;
		matchStroke?: boolean;
		class?: ClassValue;
	} = $props();

	const spec = $derived(SHAPES[shape]);
	const span = $derived(Math.max(0.001, to - from));
	const strokeWidth = $derived(
		matchStroke ? (STROKE_MATCH_REF * spec.width) / STROKE_REF_WIDTH : STROKE_REF
	);

	let length = $state(0);
	let reduced = $state(false);

	/** Measure the path once mounted so dash values match the real stroke length. */
	const measure: Attachment<SVGPathElement> = (path) => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		length = Math.ceil(path.getTotalLength());
	};
</script>

<svg
	class={['squiggle', flip && 'squiggle--flip', className]}
	viewBox={spec.viewBox}
	preserveAspectRatio={stretch ? 'none' : 'xMidYMid meet'}
	style:width
	style:height
	style:aspect-ratio={!height && !stretch ? `${spec.width} / ${spec.height}` : undefined}
	style:transform={rotate || flip
		? `${flip ? 'scaleX(-1) ' : ''}rotate(${rotate}deg)`.trim()
		: undefined}
	style:--draw-from={from}
	style:--draw-span={span}
	fill="none"
	aria-hidden="true"
	focusable="false"
	xmlns="http://www.w3.org/2000/svg"
>
	<path
		{@attach measure}
		class={[
			'squiggle__path',
			length > 0 && 'is-ready',
			length > 0 && !reduced && drive === 'instant' && 'is-instant',
			length > 0 && drive === 'progress' && 'is-progress',
			reduced && 'is-static'
		]}
		d={spec.d}
		{stroke}
		stroke-width={strokeWidth}
		stroke-linecap="round"
		stroke-linejoin="round"
		style:--len={length}
		style:--delay="{delay}s"
		style:--dur="{duration}s"
	/>
</svg>

<style>
	.squiggle {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}

	/* Hidden until measured so the full stroke never flashes before the draw-in. */
	.squiggle__path {
		opacity: 0;
	}

	.squiggle__path.is-ready,
	.squiggle__path.is-static {
		opacity: 1;
	}

	/* Instant: time-based draw on mount. */
	.squiggle__path.is-instant {
		stroke-dasharray: var(--len);
		stroke-dashoffset: var(--len);
		animation: squiggle-draw var(--dur) cubic-bezier(0.45, 0, 0.2, 1) var(--delay) forwards;
	}

	/*
	 * Progress: map ancestor `--p` through [from, to] → --draw 0→1,
	 * then dashoffset = len * (1 - draw).
	 */
	.squiggle__path.is-progress {
		stroke-dasharray: var(--len);
		--draw: clamp(0, (var(--p, 0) - var(--draw-from)) / var(--draw-span), 1);
		stroke-dashoffset: calc(var(--len) * (1 - var(--draw)));
	}

	.squiggle__path.is-static {
		stroke-dasharray: none;
		stroke-dashoffset: 0;
	}

	@keyframes squiggle-draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.squiggle__path.is-instant,
		.squiggle__path.is-progress {
			animation: none;
			stroke-dasharray: none;
			stroke-dashoffset: 0;
		}
	}
</style>
