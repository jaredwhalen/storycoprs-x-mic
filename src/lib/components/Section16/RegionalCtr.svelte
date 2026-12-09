<script lang="ts">
	import ChartBars from '#lib/components/shared/ChartBars.svelte';
	import CyclingQuote from '#lib/components/shared/CyclingQuote.svelte';
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';

	let { section, height }: SlideProps = $props();

	const BODY_MARKS: MarkSpec[] = [
		{ phrase: '0.17% YouTube click-through rate', tone: 'bold' },
		{ phrase: '0.12% nationally', tone: 'bold' },
		{ phrase: '40% higher.', tone: 'bold' }
	];

	const REVEAL_AT = 0.36;
	const REVEAL_SPAN = 0.16;
	const revealDekAt = REVEAL_AT;
	const revealChartAt = REVEAL_AT + 0.06;
	const revealSquiggleFrom = 0.18;
	const revealSquiggleTo = 0.48;
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		<div class="flourish flourish--tr" aria-hidden="true">
			<DrawSquiggle
				drive="progress"
				shape="ctrCorner"
				stroke="var(--color-oxblood)"
				width="clamp(12rem, 28vw, 21.5rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>

		{#if section.quotes?.length}
			<CyclingQuote quotes={section.quotes} placement="corner" />
		{/if}
	{/snippet}

	<div
		class="ctr"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-dek-at={revealDekAt}
		style:--reveal-chart-at={revealChartAt}
	>
		<p class="ctr__dek lead">
			<RichText text={section.body} marks={BODY_MARKS} />
		</p>

		<div class="ctr__chart">
			<ChartBars title={section.chart_title} bars={section.bars} flat replayForward />
		</div>
	</div>
</SectionShell>

<style>
	.flourish--tr {
		position: absolute;
		top: calc(var(--nav-height) + clamp(0.5rem, 1.5vh, 1.25rem));
		right: clamp(0.75rem, 2.5vw, 2rem);
		pointer-events: none;
		z-index: 0;
		overflow: visible;
	}

	.ctr {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-7);
		/* Same wide frame as Section 6 — chart spans full width, dek stays narrower. */
		width: min(100%, 52rem);
		margin-inline: auto;
		/* Extra bottom room so the corner quote + bottom flourish clear the chart. */
		padding-block: var(--space-6) clamp(10rem, 22vh, 14rem);
		--in-dek: clamp(0, (var(--p) - var(--reveal-dek-at)) / var(--reveal-span), 1);
		--in-chart: clamp(0, (var(--p) - var(--reveal-chart-at)) / var(--reveal-span), 1);
	}

	.ctr__dek {
		margin: 0;
		max-width: 40rem;
		width: 100%;
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
		opacity: var(--in-dek);
		transform: translate3d(0, calc((1 - var(--in-dek)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	.ctr__chart {
		width: 100%;
		opacity: var(--in-chart);
		transform: translate3d(0, calc((1 - var(--in-chart)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	@media (max-width: 720px) {
		.flourish--tr {
			top: calc(var(--nav-height) + var(--space-2));
			right: var(--gutter);
			width: clamp(9rem, 42vw, 14rem);
		}

		.ctr {
			width: 100%;
			gap: var(--space-4);
			/* Corner quote is a fixed chip on mobile — no need for scroll clearance. */
			padding-block: var(--space-3) calc(2.85rem + max(0.75rem, env(safe-area-inset-bottom, 0px)));
		}

		.ctr__dek {
			max-width: none;
			font-size: clamp(1.05rem, 0.95rem + 0.4vw, 1.25rem);
		}

		.ctr__chart {
			width: 100%;
		}

		.ctr__chart :global(.chart--flat .chart__header) {
			margin-bottom: var(--space-3);
		}

		.ctr__chart :global(.chart--flat .chart__title-slot) {
			min-height: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ctr__dek,
		.ctr__chart {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
