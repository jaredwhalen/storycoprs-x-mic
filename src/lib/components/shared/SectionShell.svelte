<script lang="ts">
	import type { Snippet } from 'svelte';
	import Decor, { type DecorName } from '#lib/components/shared/Decor.svelte';
	import ScrollyStage from '#lib/components/shared/ScrollyStage.svelte';

	type Tone = 'cream' | 'white' | 'charcoal' | 'olive' | 'oxblood' | 'transparent';

	let {
		slug,
		tone = 'cream',
		width = 'column',
		height = '150svh',
		source,
		divider,
		/** When false, skip the panel fade — children animate with `--p` instead. */
		animatePanel = true,
		/** `enter` starts `--p` as the slide scrolls into view (not after it pins). */
		progressMode = 'pin',
		/**
		 * On max-width 720px: `unpin` drops sticky scroll (default);
		 * `pin` keeps sticky stages (e.g. survey chart).
		 */
		narrowMode = 'unpin',
		/**
		 * `scroll`: sticky scrub stage.
		 * `immediate`: natural document flow (tall content can grow; no sticky trap).
		 */
		reveal = 'scroll',
		/** Sticky panel vertical align; `start` avoids jump when inner content grows. */
		panelAlign = 'center',
		children,
		decor
	}: {
		slug?: string;
		tone?: Tone;
		width?: 'column' | 'wide' | 'frame';
		/** Stage scroll length (CSS length), e.g. `100svh`, `240svh`. */
		height?: string;
		source?: string;
		/** Flourish drawn at the top of the slide (folded in from the section gap). */
		divider?: DecorName;
		animatePanel?: boolean;
		progressMode?: 'pin' | 'enter';
		narrowMode?: 'unpin' | 'pin';
		reveal?: 'scroll' | 'immediate';
		panelAlign?: 'center' | 'start';
		children: Snippet;
		/** Absolutely positioned flourishes (use <Decor />); pinned with the slide. */
		decor?: Snippet;
	} = $props();

	const dark = $derived(tone === 'charcoal' || tone === 'olive' || tone === 'oxblood');
</script>

<ScrollyStage
	id={slug}
	{height}
	{reveal}
	{animatePanel}
	{progressMode}
	{narrowMode}
	{panelAlign}
	source={source ?? ''}
	sourceTone={dark ? 'light' : 'dark'}
	class={['shell', `shell--${tone}`]}
	backdrop={decor}
>
	<div class={['shell__inner', `shell__inner--${width}`]}>
		{#if divider}
			<div class="shell__divider" aria-hidden="true">
				<Decor name={divider} inline />
			</div>
		{/if}
		{@render children()}
	</div>
</ScrollyStage>

<style>
	/* Background lives on the stage root so the slide is a full-bleed panel. */
	:global(.shell--cream) {
		background: var(--color-cream);
		color: var(--color-charcoal);
	}

	:global(.shell--white) {
		background: var(--color-white);
		color: var(--color-charcoal);
	}

	:global(.shell--charcoal) {
		background: var(--color-charcoal);
		color: var(--color-cream);
	}

	:global(.shell--olive) {
		background: var(--color-olive);
		color: var(--color-cream);
	}

	:global(.shell--oxblood) {
		background: var(--color-oxblood);
		color: var(--color-cream);
	}

	:global(.shell--transparent) {
		background: transparent;
		color: var(--color-charcoal);
	}

	.shell__inner {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		margin-inline: auto;
		padding: var(--space-5) var(--gutter) var(--space-6);
		min-height: 0;
	}

	@media (max-width: 720px) {
		.shell__inner {
			gap: var(--space-3);
			padding: var(--space-3) var(--gutter) var(--space-4);
		}
	}

	.shell__inner--column {
		width: min(100%, calc(var(--column) + 2 * var(--gutter)));
	}

	.shell__inner--wide {
		width: min(100%, calc(var(--wide) + 2 * var(--gutter)));
	}

	.shell__inner--frame {
		width: min(100%, var(--frame-max));
	}

	.shell__divider {
		margin-bottom: calc(-1 * var(--space-3));
	}
</style>
