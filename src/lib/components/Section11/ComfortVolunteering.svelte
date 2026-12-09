<script lang="ts">
	import ChartBars from '#lib/components/shared/ChartBars.svelte';
	import CyclingQuote from '#lib/components/shared/CyclingQuote.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import { numberMarks, type MarkSpec } from '#lib/content/rich.ts';

	let { section, height, divider }: SlideProps = $props();

	const BODY_MARKS = $derived.by((): MarkSpec[] => [
		{ phrase: 'Walls', tone: 'bold' },
		{ phrase: 'Jelks & Drew', tone: 'olive' },
		...numberMarks(section.body)
	]);

	const REVEAL_AT = 0.36;
	const REVEAL_SPAN = 0.16;
	const revealBodyAt = REVEAL_AT;
	const revealChartAt = REVEAL_AT + 0.08;
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	width="wide"
	source={section.source}
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		{#if section.quotes?.length}
			<CyclingQuote quotes={section.quotes} placement="corner" />
		{/if}
	{/snippet}

	<div
		class="comfort"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-body-at={revealBodyAt}
		style:--reveal-chart-at={revealChartAt}
		style:--chart-avatar-o="1"
	>
		<div class="comfort__header-slot" aria-hidden="true"></div>

		{#if section.body}
			<p class="comfort__body lead">
				<RichText text={section.body} marks={BODY_MARKS} />
			</p>
		{/if}

		<div class="comfort__chart">
			<ChartBars
				title={section.chart_title}
				label={section.chart_label}
				bars={section.bars}
				avatars
				quotedTitle
			/>
		</div>
	</div>
</SectionShell>

<style>
	.comfort {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		width: 100%;
		--in-body: clamp(0, (var(--p) - var(--reveal-body-at)) / var(--reveal-span), 1);
		--in-chart: clamp(0, (var(--p) - var(--reveal-chart-at)) / var(--reveal-span), 1);
	}

	.comfort__header-slot {
		height: 2.85rem;
		width: 100%;
		flex-shrink: 0;
	}

	.comfort__body {
		margin: 0;
		width: min(100%, var(--column));
		text-align: left;
		text-wrap: pretty;
		opacity: var(--in-body);
		transform: translate3d(0, calc((1 - var(--in-body)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	/* Name accents: Walls stays ink-bold; Jelks & Drew picks up the olive story color. */
	.comfort__body :global(.mark--olive) {
		background: none;
		color: var(--color-olive);
		padding: 0;
		font-weight: var(--fw-bold);
	}

	.comfort__body :global(.mark--bold) {
		font-weight: var(--fw-bold);
	}

	.comfort__chart {
		width: min(100%, var(--column));
		opacity: var(--in-chart);
		transform: translate3d(0, calc((1 - var(--in-chart)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	@media (prefers-reduced-motion: reduce) {
		.comfort__body,
		.comfort__chart {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
