<script lang="ts">
	let {
		text = '[Placeholder: quote]',
		attribution = '[Placeholder: attribution]',
		side = 'left',
		featured = false
	}: {
		text?: string;
		attribution?: string;
		side?: 'left' | 'right' | 'center' | string;
		featured?: boolean;
	} = $props();

	const align = $derived(side === 'right' ? 'right' : side === 'center' ? 'center' : 'left');
</script>

<figure class={['quote', { 'quote--featured': featured }]} data-side={align}>
	<blockquote>
		<span class="quote__mark" aria-hidden="true">“</span>
		<p>{text}</p>
	</blockquote>
	{#if attribution}
		<figcaption>— {attribution}</figcaption>
	{/if}
</figure>

<style>
	.quote {
		margin: 0;
		max-width: 36rem;
		padding: 1.25rem 1.35rem 1.1rem;
		background: var(--color-white);
		border: 2px solid var(--color-olive);
		border-radius: 1.4rem 1.4rem 1.4rem 0.35rem;
		box-shadow: var(--shadow-soft);
	}

	.quote[data-side='right'] {
		margin-left: auto;
		border-color: var(--color-oxblood);
		border-radius: 1.4rem 1.4rem 0.35rem 1.4rem;
	}

	.quote[data-side='center'] {
		margin-inline: auto;
		border-color: var(--color-charcoal);
		border-radius: 1.5rem;
		text-align: center;
	}

	.quote--featured {
		padding: 1.75rem 1.5rem 1.4rem;
	}

	.quote--featured .quote__mark {
		font-size: clamp(3.5rem, 8vw, 5.5rem);
		line-height: 0.7;
		opacity: 0.9;
	}

	blockquote {
		margin: 0;
	}

	blockquote p {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.08rem;
		line-height: 1.45;
	}

	.quote__mark {
		display: block;
		font-family: var(--font-display);
		font-size: 2.4rem;
		line-height: 0.8;
		color: var(--color-olive);
		margin-bottom: 0.35rem;
	}

	.quote[data-side='right'] .quote__mark {
		color: var(--color-oxblood);
	}

	.quote[data-side='center'] .quote__mark {
		color: var(--color-charcoal);
	}

	figcaption {
		margin-top: 0.85rem;
		font-size: 0.85rem;
		color: color-mix(in srgb, var(--color-charcoal) 70%, transparent);
	}
</style>
