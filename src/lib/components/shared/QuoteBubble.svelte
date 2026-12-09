<script lang="ts">
	import type { Quote } from '#lib/content/types.ts';
	import { splitAttribution } from '#lib/content/rich.ts';
	import { quoteFrameFor, quoteFrameSpec, type QuoteFrameId } from '#lib/quoteFrames.ts';
	import { typologyAccent, typologyFromSegment } from '#lib/typology.ts';

	let {
		quote,
		shape = 0,
		frame,
		/** Marks + copy color. Outline stroke is a light mix of this. */
		color
	}: {
		quote: Quote;
		/** Index into the shared frame cycle when `frame` is omitted. */
		shape?: number;
		frame?: QuoteFrameId;
		color?: string;
	} = $props();

	const attribution = $derived(splitAttribution(quote.attribution));
	const typology = $derived(typologyFromSegment(attribution.segment));
	const featured = $derived(quote.featured === true || quote.featured === 'true');
	const accent = $derived(
		color ?? (typology ? typologyAccent(typology) : 'var(--color-charcoal)')
	);
	const frameId = $derived(frame ?? quoteFrameFor(shape));
	const frameSpec = $derived(quoteFrameSpec(frameId));
	const box = $derived(frameSpec.textBox);
</script>

<figure
	class={[
		'bubble',
		`bubble--${frameSpec.layout}`,
		`bubble--${frameId}`,
		featured && 'bubble--featured'
	]}
	style:--accent={accent}
	style:--tb-x0="{box.x0}rem"
	style:--tb-y0="{box.y0}rem"
	style:--tb-x1="{box.x1}rem"
	style:--tb-y1="{box.y1}rem"
>
	<!-- Stretchable outline — full bubble box; textBox pads the copy inside. -->
	<svg
		class="bubble__outline"
		viewBox={frameSpec.outline.viewBox}
		preserveAspectRatio="none"
		aria-hidden="true"
		focusable="false"
	>
		<path
			d={frameSpec.outline.d}
			fill="none"
			stroke="var(--frame)"
			stroke-width="4"
			stroke-linecap="round"
			stroke-linejoin="round"
			vector-effect="non-scaling-stroke"
		/>
	</svg>

	{#if frameSpec.openMarks}
		<svg
			class="bubble__marks bubble__marks--open"
			viewBox={frameSpec.openMarks.viewBox}
			aria-hidden="true"
			focusable="false"
		>
			<path d={frameSpec.openMarks.d} fill="var(--accent)" />
		</svg>
	{/if}

	{#if frameSpec.closeMarks}
		<svg
			class="bubble__marks bubble__marks--close"
			viewBox={frameSpec.closeMarks.viewBox}
			aria-hidden="true"
			focusable="false"
		>
			<path d={frameSpec.closeMarks.d} fill="var(--accent)" />
		</svg>
	{/if}

	<blockquote class="bubble__text">
		<p>{quote.text}</p>
	</blockquote>
	{#if attribution.who}
		<figcaption class="bubble__who">
			<span class="bubble__credit">
				— {attribution.who}{#if attribution.segment}<span class="bubble__dot" aria-hidden="true"
						>&nbsp;·&nbsp;</span
					><span class="bubble__segment">{attribution.segment}</span>{/if}
			</span>
		</figcaption>
	{/if}
</figure>

<style>
	.bubble {
		--mark-size: 4.35rem;
		/* Soft frame stroke derived from the accent prop. */
		--frame: color-mix(in srgb, var(--accent) 32%, white);
		position: relative;
		isolation: isolate;
		margin: 0;
		/* textBox from quoteFrames — equal sides ⇒ equal padding around the copy. */
		padding: var(--tb-y0) var(--tb-x1) var(--tb-y1) var(--tb-x0);
		color: var(--accent);
		background: transparent;
	}

	.bubble__outline {
		position: absolute;
		inset: 0;
		z-index: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.bubble--underline .bubble__outline {
		inset: auto 0 0;
		height: 2.75rem;
	}

	/* Fixed size — original corner placement. */
	.bubble__marks {
		position: absolute;
		z-index: 1;
		width: var(--mark-size);
		height: auto;
		overflow: visible;
		pointer-events: none;
	}

	.bubble__marks--open {
		top: 0.15rem;
		left: 0.85rem;
	}

	.bubble--underline .bubble__marks--open {
		left: 0.05rem;
	}

	/* Bracket stroke starts mid-box — drop open marks to meet it. */
	.bubble--bracket .bubble__marks--open {
		top: 1.5rem;
		left: 0.55rem;
	}

	.bubble__marks--close {
		right: 0.75rem;
		bottom: 0.15rem;
	}

	.bubble__text,
	.bubble__who {
		position: relative;
		z-index: 2;
	}

	.bubble__text {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: var(--fw-semibold);
		line-height: 1.55;
		text-wrap: pretty;
	}

	.bubble__text p {
		margin: 0;
	}

	.bubble__who {
		margin: 0.85rem 0 0;
		font-size: var(--fs-sm);
		line-height: 1.4;
	}

	.bubble__credit {
		font-weight: var(--fw-bold);
	}

	.bubble__dot {
		font-weight: var(--fw-regular);
	}

	.bubble__segment {
		font-weight: var(--fw-bold);
	}

	.bubble--featured {
		--mark-size: 5.1rem;
	}

	.bubble--featured .bubble__text {
		font-size: clamp(1.2rem, 1rem + 0.75vw, 1.6rem);
		line-height: 1.45;
	}

	@media (max-width: 720px) {
		.bubble {
			--mark-size: 3.75rem;
			/* Scale textBox insets down a bit on small screens. */
			padding: calc(var(--tb-y0) * 0.85) calc(var(--tb-x1) * 0.85) calc(var(--tb-y1) * 0.85)
				calc(var(--tb-x0) * 0.85);
		}

		.bubble__marks--open {
			left: 0.55rem;
		}
	}
</style>
