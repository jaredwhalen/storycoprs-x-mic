<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import type { SquiggleTone, SquiggleVariant } from '#lib/content/layoutTypes.ts';
	import DrawSquiggle, { type SquiggleShape } from './DrawSquiggle.svelte';

	const SHAPES: SquiggleShape[] = [
		'dividerMobile',
		'waveTopMobile',
		'singleTeardropMobile',
		'ctrDividerMobile',
		'methodsTlMobile',
		'meander',
		'statWaveMobile'
	];
	const TONES: SquiggleTone[] = ['olive', 'oxblood', 'charcoal'];

	/** Mobile-only crops — desktop flourishes keep the original shapes. */
	const VARIANT_SHAPE: Record<SquiggleVariant, SquiggleShape> = {
		'loop-right': 'dividerMobile',
		'loop-left': 'singleTeardropMobile',
		wave: 'waveTopMobile',
		'double-loop': 'dividerMobile',
		'wave-soft': 'ctrDividerMobile',
		spiral: 'methodsTlMobile',
		meander: 'meander',
		ribbon: 'statWaveMobile'
	};

	const TONE_STROKE: Record<SquiggleTone, string> = {
		olive: 'var(--color-olive)',
		oxblood: 'var(--color-oxblood)',
		charcoal: 'var(--color-charcoal)'
	};

	let {
		/** Cycle seed when variant/tone are omitted. */
		index = 0,
		variant,
		tone
	}: {
		index?: number;
		variant?: SquiggleVariant;
		tone?: SquiggleTone;
	} = $props();

	const shape = $derived(variant ? VARIANT_SHAPE[variant] : SHAPES[index % SHAPES.length]!);
	const resolvedTone = $derived(tone ?? TONES[index % TONES.length]!);
	const stroke = $derived(TONE_STROKE[resolvedTone]);

	let visible = $state(false);

	/** Remount the stroke when the divider enters view so it draws on scroll. */
	const observe: Attachment<HTMLElement> = (node) => {
		if (typeof IntersectionObserver === 'undefined') {
			visible = true;
			return;
		}

		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
						visible = true;
					} else if (!entry.isIntersecting) {
						visible = false;
					}
				}
			},
			{ threshold: [0, 0.35, 0.6], rootMargin: '0px 0px -8% 0px' }
		);

		io.observe(node);
		return () => io.disconnect();
	};
</script>

<div class="squiggle-divider" {@attach observe} aria-hidden="true">
	{#if visible}
		<!-- No stretch: xMidYMid meet keeps the stroke optically centered in the track. -->
		<DrawSquiggle
			drive="instant"
			{shape}
			{stroke}
			width="100%"
			matchStroke
			duration={1.15}
		/>
	{/if}
</div>

<style>
	/* Mobile-only — desktop keeps corner flourishes instead. */
	.squiggle-divider {
		display: none;
	}

	@media (max-width: 720px) {
		.squiggle-divider {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			padding: var(--space-4) var(--gutter);
			overflow: visible;
			pointer-events: none;
		}

		.squiggle-divider :global(.squiggle) {
			flex: 0 1 auto;
			width: min(100%, 22.5rem);
			max-width: 100%;
			height: auto;
			margin-inline: auto;
			overflow: visible;
		}
	}
</style>
