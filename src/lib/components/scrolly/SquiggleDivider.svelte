<script lang="ts">
	import type { Attachment } from 'svelte/attachments';

	/** Five flourishes from Preferred Color Palette & Chart Visual Direction. */
	type Variant = 'loop-right' | 'loop-left' | 'wave' | 'double-loop' | 'wave-soft';
	type Tone = 'olive' | 'oxblood' | 'charcoal';

	const PATHS: Record<Variant, string> = {
		// Gentle wave + single upward loop on the right (olive in reference)
		'loop-right':
			'M28 42 C90 28 140 58 200 40 C260 22 300 54 360 44 C420 34 460 56 520 42 C560 32 580 48 600 40 C618 28 628 18 640 28 C652 40 648 58 632 54 C618 50 622 34 640 30 C680 22 730 48 772 40',
		// Wave + single upward loop on the left (oxblood in reference)
		'loop-left':
			'M28 44 C70 52 100 28 130 36 C148 42 152 22 138 18 C122 12 108 28 124 40 C140 52 180 30 240 42 C300 54 360 28 420 40 C480 52 540 30 600 44 C660 56 720 32 772 42',
		// Continuous sine-like wave (charcoal / navy in reference)
		wave: 'M28 40 C90 18 150 62 220 40 C290 18 350 62 420 40 C490 18 550 62 620 40 C690 18 740 56 772 40',
		// Wave + double cursive loops on the right (olive in reference)
		'double-loop':
			'M28 44 C100 30 160 56 230 40 C300 24 360 58 430 44 C490 32 530 52 560 42 C580 34 590 20 605 28 C620 36 615 54 600 52 C588 50 592 36 608 32 C622 28 635 20 650 28 C665 36 660 54 645 52 C632 50 636 36 652 32 C700 22 740 52 772 42',
		// Softer continuous wave (oxblood in reference)
		'wave-soft':
			'M28 42 C100 58 160 24 230 40 C300 56 360 26 430 42 C500 58 560 26 630 40 C700 54 740 30 772 42'
	};

	const TONE_COLORS: Record<Tone, string> = {
		olive: 'var(--color-olive)',
		oxblood: 'var(--color-oxblood)',
		charcoal: 'var(--color-charcoal)'
	};

	const VARIANT_DEFAULT_TONE: Record<Variant, Tone> = {
		'loop-right': 'olive',
		'loop-left': 'oxblood',
		wave: 'charcoal',
		'double-loop': 'olive',
		'wave-soft': 'oxblood'
	};

	const VARIANT_CYCLE: Variant[] = [
		'loop-right',
		'loop-left',
		'wave',
		'double-loop',
		'wave-soft'
	];

	let {
		variant,
		index = 0,
		tone,
		once = true
	}: {
		/** Explicit flourish; if omitted, cycles by index (0–4). */
		variant?: Variant;
		index?: number;
		tone?: Tone;
		/** Draw once on enter (true) or redraw when re-entering viewport. */
		once?: boolean;
	} = $props();

	const resolvedVariant = $derived(variant ?? VARIANT_CYCLE[Math.abs(index) % VARIANT_CYCLE.length]);
	const resolvedTone = $derived(tone ?? VARIANT_DEFAULT_TONE[resolvedVariant]);
	const d = $derived(PATHS[resolvedVariant]);
	const stroke = $derived(TONE_COLORS[resolvedTone]);

	let drawn = $state(false);
	let pathLength = $state(900);

	/**
	 * Measure path length for CSS dash vars only.
	 * Never set inline strokeDashoffset — that overrides `.squiggle__svg--drawn`
	 * and leaves the line invisible.
	 */
	const observe: Attachment<SVGSVGElement> = (svg) => {
		const path = svg.querySelector('path');
		if (!(path instanceof SVGPathElement)) return;

		pathLength = Math.max(1, path.getTotalLength());

		const reduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reduced) {
			drawn = true;
			return;
		}

		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting && entry.intersectionRatio > 0.15) {
						drawn = true;
						if (once) io.unobserve(svg);
					} else if (!once && !entry.isIntersecting) {
						drawn = false;
					}
				}
			},
			{ threshold: [0, 0.15, 0.35, 0.6], rootMargin: '0px 0px -6% 0px' }
		);

		io.observe(svg);
		return () => io.disconnect();
	};
</script>

<div class="squiggle" aria-hidden="true" data-variant={resolvedVariant} data-tone={resolvedTone}>
	<svg
		{@attach observe}
		class={['squiggle__svg', { 'squiggle__svg--drawn': drawn }]}
		viewBox="0 0 800 80"
		preserveAspectRatio="xMidYMid meet"
		style:--path-length="{pathLength}"
	>
		<path
			{d}
			fill="none"
			stroke={stroke}
			stroke-width="3.25"
			stroke-linecap="round"
			stroke-linejoin="round"
			vector-effect="non-scaling-stroke"
		/>
	</svg>
</div>

<style>
	.squiggle {
		display: grid;
		place-items: center;
		width: min(100%, 48rem);
		margin-inline: auto;
		padding-block: clamp(1rem, 3vw, 2rem);
		padding-inline: var(--section-pad-x);
		pointer-events: none;
		position: relative;
		z-index: 2;
	}

	.squiggle__svg {
		width: 100%;
		height: auto;
		min-height: 2.75rem;
		overflow: visible;
		display: block;
	}

	.squiggle__svg path {
		/* CSS-only dash animation — no competing inline styles */
		stroke-dasharray: var(--path-length);
		stroke-dashoffset: var(--path-length);
		transition: stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.squiggle__svg--drawn path {
		stroke-dashoffset: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.squiggle__svg path {
			stroke-dashoffset: 0;
			transition: none;
		}
	}
</style>
