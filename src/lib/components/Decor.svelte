<script lang="ts" module>
	/** Figma decorative flourishes: file + intrinsic size (px). */
	const FILES = {
		'corner-blue-tr': ['corner-blue-tr.svg', 239, 357],
		'corner-lower-right-olive': ['corner-lower-right-olive.svg', 307, 142],
		'corner-upper-left-olive': ['corner-upper-left-olive.svg', 306, 155],
		'divider-olive-double-teardrop': ['divider-olive-double-teardrop.svg', 1084, 86],
		'divider-olive-single-teardrop': ['divider-olive-single-teardrop.svg', 1084, 85],
		'divider-wave-top': ['divider-wave-top.svg', 1084, 27],
		'navy-tall-serpentine': ['navy-tall-serpentine.svg', 394, 375],
		'spiral-oxblood-tl': ['spiral-oxblood-tl.svg', 547, 178],
		'spiral-oxblood-tr': ['spiral-oxblood-tr.svg', 444, 151],
		'wave-olive-bl': ['wave-olive-bl.svg', 414, 181],
		'wave-olive-br': ['wave-olive-br.svg', 439, 166]
	} as const;

	export type DecorName = keyof typeof FILES;
</script>

<script lang="ts">
	import { assetUrl } from '#lib/paths.ts';


	let {
		name,
		inline = false,
		width,
		top,
		right,
		bottom,
		left,
		flip = false,
		hideOnMobile = false
	}: {
		name: DecorName;
		/** Flow-level divider (centered, full column) instead of absolutely positioned flourish. */
		inline?: boolean;
		/** CSS width; defaults to intrinsic size. */
		width?: string;
		top?: string;
		right?: string;
		bottom?: string;
		left?: string;
		flip?: boolean;
		hideOnMobile?: boolean;
	} = $props();

	const file = $derived(FILES[name]);
</script>

<img
	class={['decor', inline && 'decor--inline', hideOnMobile && 'decor--hide-sm']}
	src={assetUrl(`/media/figma/decor/${file[0]}`)}
	width={file[1]}
	height={file[2]}
	alt=""
	aria-hidden="true"
	loading="lazy"
	decoding="async"
	style:width={width ?? `${file[1]}px`}
	style:top
	style:right
	style:bottom
	style:left
	style:transform={flip ? 'scaleX(-1)' : undefined}
/>

<style>
	.decor {
		position: absolute;
		max-width: 34vw;
		height: auto;
		pointer-events: none;
		user-select: none;
	}

	.decor--inline {
		position: relative;
		display: block;
		width: min(100%, 1084px) !important;
		max-width: 100%;
		margin-inline: auto;
	}

	@media (max-width: 720px) {
		.decor--hide-sm {
			display: none;
		}

		.decor:not(.decor--inline) {
			max-width: 42vw;
			opacity: 0.85;
		}
	}
</style>
