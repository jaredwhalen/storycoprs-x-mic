<script lang="ts">
	import type { Quote } from '#lib/content/types.ts';
	import { splitAttribution } from '#lib/content/rich.ts';
	import { typologyAccent, typologyFromSegment } from '#lib/typology.ts';

	let { quote, shape = 0 }: { quote: Quote; shape?: number } = $props();

	const attribution = $derived(splitAttribution(quote.attribution));
	const typology = $derived(typologyFromSegment(attribution.segment));
	const featured = $derived(quote.featured === true || quote.featured === 'true');
	/** Uncertain = blue frame, Obstructed = green frame, anything else = neutral. */
	const variant = $derived(
		typology === 'uncertain' || typology === 'obstructed' ? typology : 'neutral'
	);
</script>

<figure
	class={['bubble', `bubble--${variant}`, `bubble--shape-${shape % 4}`, featured && 'bubble--featured']}
	style:--accent={typology ? typologyAccent(typology) : 'var(--color-charcoal)'}
>
	<span class="bubble__mark" aria-hidden="true">“</span>
	<blockquote class="bubble__text">
		<p>{quote.text}</p>
	</blockquote>
	{#if attribution.who}
		<figcaption class="bubble__who">
			<span class="bubble__name">{attribution.who}</span>
			{#if attribution.segment}
				<span class="bubble__tag">{attribution.segment}</span>
			{/if}
		</figcaption>
	{/if}
</figure>

<style>
	.bubble {
		--frame: var(--color-line);
		--fill: var(--color-white);
		position: relative;
		margin: 0;
		padding: 2.25rem 2rem 1.5rem;
		background: var(--fill);
		color: var(--color-charcoal);
		border: 3px solid var(--frame);
		border-radius: 2.25rem 2.75rem 2.5rem 3.25rem / 2rem 2.5rem 2.75rem 2.25rem;
		box-shadow: 0 2px 0 rgba(48, 62, 72, 0.04);
	}

	.bubble--uncertain {
		--frame: var(--quote-uncertain-line);
	}

	.bubble--obstructed {
		--frame: var(--quote-obstructed-line);
	}

	/* Hand-drawn feeling: vary the outline between bubbles. */
	.bubble--shape-1 {
		border-radius: 3rem 2rem 3.25rem 2.25rem / 2.5rem 2.25rem 2rem 2.75rem;
	}

	.bubble--shape-2 {
		border-radius: 2.5rem 3.25rem 2rem 2.75rem / 2.75rem 2rem 2.5rem 2.25rem;
	}

	.bubble--shape-3 {
		border-radius: 2rem 2.5rem 3.25rem 2.75rem / 2.25rem 2.75rem 2.25rem 2rem;
	}

	.bubble__mark {
		position: absolute;
		top: -0.15rem;
		left: 1.5rem;
		font-size: 4.5rem;
		font-weight: var(--fw-bold);
		line-height: 1;
		color: var(--accent);
		transform: translateY(-35%);
		pointer-events: none;
	}

	.bubble__text {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: var(--fw-semibold);
		line-height: 1.5;
	}

	.bubble__who {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		margin-top: var(--space-4);
		font-size: var(--fs-sm);
	}

	.bubble__name {
		font-weight: var(--fw-bold);
	}

	.bubble__tag {
		padding: 0.1em 0.75em;
		border-radius: var(--radius-pill);
		background: var(--accent);
		color: var(--color-white);
		font-size: var(--fs-xs);
		font-weight: var(--fw-semibold);
		letter-spacing: 0.03em;
		text-transform: uppercase;
	}

	/* Featured: bigger, bolder type with a heavier frame */
	.bubble--featured {
		padding: 3.5rem 2.5rem 2rem;
		border-width: 4px;
	}

	.bubble--featured .bubble__mark {
		font-size: 6rem;
		left: 2rem;
	}

	.bubble--featured .bubble__text {
		font-size: clamp(1.25rem, 1rem + 0.9vw, 1.75rem);
		line-height: 1.4;
	}

	@media (max-width: 720px) {
		.bubble {
			padding: 2.5rem 1.25rem 1.25rem;
		}

		.bubble--featured {
			padding: 3rem 1.5rem 1.5rem;
		}
	}
</style>
