<script lang="ts">
	import type { Snippet } from 'svelte';
	import Decor, { type DecorName } from '#lib/components/Decor.svelte';
	import ScrollyStage from '#lib/components/ScrollyStage.svelte';

	type Tone = 'cream' | 'white' | 'charcoal' | 'olive' | 'oxblood';

	let {
		slug,
		tone = 'cream',
		width = 'column',
		height = '150svh',
		source,
		divider,
		children,
		decor
	}: {
		slug?: string;
		tone?: Tone;
		width?: 'column' | 'wide';
		/** Stage scroll length (CSS length), e.g. `100svh`, `240svh`. */
		height?: string;
		source?: string;
		/** Flourish drawn at the top of the slide (folded in from the section gap). */
		divider?: DecorName;
		children: Snippet;
		/** Absolutely positioned flourishes (use <Decor />); pinned with the slide. */
		decor?: Snippet;
	} = $props();

	const dark = $derived(tone === 'charcoal' || tone === 'olive' || tone === 'oxblood');
</script>

<ScrollyStage id={slug} {height} class={['shell', `shell--${tone}`]} backdrop={decor}>
	<div class={['shell__inner', `shell__inner--${width}`]}>
		{#if divider}
			<div class="shell__divider" aria-hidden="true">
				<Decor name={divider} inline />
			</div>
		{/if}
		{@render children()}
		{#if source}
			<p class={['source', dark && 'source--light']}>{source}</p>
		{/if}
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

	.shell__inner {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		margin-inline: auto;
		padding: var(--space-5) var(--gutter) var(--space-6);
		min-height: 0;
	}

	.shell__inner--column {
		width: min(100%, calc(var(--column) + 2 * var(--gutter)));
	}

	.shell__inner--wide {
		width: min(100%, calc(var(--wide) + 2 * var(--gutter)));
	}

	.shell__divider {
		margin-bottom: calc(-1 * var(--space-3));
	}

	.shell__inner > :global(.source) {
		margin-top: var(--space-3);
		border-top: 1px solid currentColor;
		padding-top: var(--space-4);
		opacity: 0.85;
	}
</style>
