<script lang="ts">
	import type { Snippet } from 'svelte';
	import Reveal from './Reveal.svelte';

	let {
		id,
		slug,
		headline,
		source,
		children
	}: {
		id?: number | string;
		slug?: string;
		headline?: string;
		source?: string;
		children?: Snippet;
	} = $props();

	const anchor = $derived(slug ? `section-${slug}` : id != null ? `section-${id}` : undefined);
</script>

<section class="chapter" id={anchor} data-section-id={id}>
	<div class="chapter__inner">
		{#if headline}
			<Reveal y={24}>
				<h2 class="chapter__headline">{headline}</h2>
			</Reveal>
		{/if}

		{#if children}
			<Reveal y={32} delay={80} stagger class="chapter__body">
				{@render children()}
			</Reveal>
		{/if}

		{#if source}
			<Reveal y={16} delay={160}>
				<p class="source-note">{source}</p>
			</Reveal>
		{/if}
	</div>
</section>

<style>
	.chapter {
		position: relative;
		padding: clamp(3.5rem, 10vw, 7rem) var(--section-pad-x);
		border: none;
		background: transparent;
	}

	.chapter__inner {
		max-width: var(--content-max);
		margin-inline: auto;
	}

	.chapter__headline {
		margin: 0 0 1.5rem;
		font-size: clamp(1.7rem, 3.4vw, 2.55rem);
		max-width: 22ch;
	}

	.chapter :global(.chapter__body) {
		display: grid;
		gap: 1.5rem;
	}
</style>
