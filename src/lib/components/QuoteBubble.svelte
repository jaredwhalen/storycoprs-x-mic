<script lang="ts">
	let {
		text = '',
		attribution = '',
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

{#if text}
	<figure class={['quote', { 'quote--featured': featured }]} data-side={align}>
		<blockquote>
			<span class="quote__mark" aria-hidden="true">“</span>
			<p>{text}</p>
		</blockquote>
		{#if attribution}
			<figcaption>— {attribution}</figcaption>
		{/if}
	</figure>
{/if}

<style>
	.quote {
		margin: 0;
		max-width: 38rem;
		padding: 1.6rem 1.65rem 1.4rem;
		background: var(--color-white);
		border: 2px solid var(--color-olive);
		border-radius: 1.5rem 1.5rem 1.5rem 0.4rem;
		box-shadow: var(--shadow-soft);
	}

	.quote[data-side='right'] {
		margin-left: auto;
		border-color: var(--color-oxblood);
		border-radius: 1.5rem 1.5rem 0.4rem 1.5rem;
	}

	.quote[data-side='center'] {
		margin-inline: auto;
		border-color: var(--color-charcoal);
		border-radius: 1.65rem;
		text-align: center;
	}

	.quote--featured {
		padding: 2.15rem 1.85rem 1.75rem;
	}

	.quote--featured .quote__mark {
		font-size: clamp(3.75rem, 8vw, 5.75rem);
		line-height: 0.7;
		opacity: 0.9;
	}

	blockquote {
		margin: 0;
	}

	blockquote p {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 1.125rem;
		font-weight: 500;
		line-height: 1.6;
		letter-spacing: 0.01em;
	}

	.quote__mark {
		display: block;
		font-family: var(--font-quote);
		font-size: 2.75rem;
		font-weight: 700;
		line-height: 0.8;
		color: var(--color-olive);
		margin-bottom: 0.55rem;
	}

	.quote[data-side='right'] .quote__mark {
		color: var(--color-oxblood);
	}

	.quote[data-side='center'] .quote__mark {
		color: var(--color-charcoal);
	}

	figcaption {
		margin-top: 1.1rem;
		font-family: var(--font-sans);
		font-size: 0.875rem;
		font-weight: 500;
		letter-spacing: var(--tracking-ui);
		color: color-mix(in srgb, var(--color-charcoal) 70%, transparent);
	}
</style>
