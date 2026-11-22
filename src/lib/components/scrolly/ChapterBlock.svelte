<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		id,
		slug,
		headline,
		source,
		tone = 'cream',
		children
	}: {
		id?: number | string;
		slug?: string;
		headline?: string;
		source?: string;
		tone?: 'cream' | 'stone' | 'olive-wash';
		children?: Snippet;
	} = $props();

	const anchor = $derived(slug ? `section-${slug}` : id != null ? `section-${id}` : undefined);
</script>

<section class="chapter" id={anchor} data-section-id={id} data-tone={tone}>
	<div class="chapter__inner">
		{#if headline}
			<h2 class="chapter__headline">{headline}</h2>
		{/if}

		{#if children}
			<div class="chapter__body">
				{@render children()}
			</div>
		{/if}

		{#if source}
			<p class="source-note">{source}</p>
		{/if}
	</div>
</section>

<style>
	.chapter {
		position: relative;
		padding: clamp(4.5rem, 12vw, 8rem) var(--section-pad-x);
		border: none;
	}

	.chapter[data-tone='cream'] {
		background: transparent;
	}

	.chapter[data-tone='stone'] {
		background: color-mix(in srgb, var(--color-pale-stone) 70%, transparent);
	}

	.chapter[data-tone='olive-wash'] {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--color-olive) 10%, transparent),
			color-mix(in srgb, var(--color-pale-stone) 45%, transparent)
		);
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

	.chapter__body {
		display: grid;
		gap: 1.5rem;
	}
</style>
