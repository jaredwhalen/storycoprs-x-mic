<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		id,
		slug,
		headline,
		source,
		background = false,
		children
	}: {
		id?: number | string;
		slug?: string;
		headline?: string;
		source?: string;
		background?: boolean;
		children?: Snippet;
	} = $props();

	const anchor = $derived(slug ? `section-${slug}` : id != null ? `section-${id}` : undefined);
</script>

<section class={['section', { 'section--bg': background }]} id={anchor} data-section-id={id}>
	<div class="section__inner">
		{#if headline}
			<h2 class="section__headline">{headline}</h2>
		{/if}

		{#if children}
			<div class="section__body">
				{@render children()}
			</div>
		{/if}

		{#if source}
			<p class="source-note">{source}</p>
		{/if}
	</div>
</section>

<style>
	.section {
		position: relative;
		padding: var(--section-pad-y) var(--section-pad-x);
		border-bottom: none;
	}

	.section--bg {
		background:
			linear-gradient(
				180deg,
				color-mix(in srgb, var(--color-olive) 10%, transparent),
				color-mix(in srgb, var(--color-pale-stone) 55%, transparent)
			);
	}

	.section--bg::before {
		content: '';
		position: absolute;
		inset: 0;
		background:
			repeating-linear-gradient(
				-12deg,
				transparent,
				transparent 18px,
				color-mix(in srgb, var(--color-charcoal) 3%, transparent) 18px,
				color-mix(in srgb, var(--color-charcoal) 3%, transparent) 19px
			);
		pointer-events: none;
		opacity: 0.6;
	}

	.section__inner {
		position: relative;
		max-width: var(--content-max);
		margin-inline: auto;
	}

	.section__headline {
		margin: 0 0 1.75rem;
		font-family: var(--font-sans);
		font-size: clamp(1.7rem, 3.4vw, 2.55rem);
		font-weight: 600;
		line-height: var(--leading-display);
		letter-spacing: var(--tracking-display);
		max-width: 24ch;
	}

	.section__body {
		display: grid;
		gap: 1.75rem;
	}
</style>
