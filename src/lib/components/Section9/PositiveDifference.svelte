<script lang="ts">
	import ChartBars from '#lib/components/shared/ChartBars.svelte';
	import CyclingQuote from '#lib/components/shared/CyclingQuote.svelte';
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { Section } from '#lib/content/types.ts';
	import { numberMarks, type MarkSpec } from '#lib/content/rich.ts';
	import { experimentBridge } from '#lib/experimentBridge.svelte.ts';
	import { MediaQuery } from 'svelte/reactivity';
	import { fade } from 'svelte/transition';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	const isNarrow = new MediaQuery('(max-width: 720px)');

	let {
		section,
		steps = [],
		height,
		divider
	}: SlideProps & {
		/** Later survey beats (10, 11) — same sticky frame, scroll-driven swaps. */
		steps?: Section[];
	} = $props();

	const REVEAL_AT = 0.22;
	const REVEAL_SPAN = 0.1;
	const revealBodyAt = REVEAL_AT;
	const revealChartAt = REVEAL_AT + 0.05;
	const revealSquiggleFrom = REVEAL_AT;
	const revealSquiggleTo = REVEAL_AT + 0.28;

	const beats = $derived([section, ...steps].filter((s): s is Section => !!s?.slug));

	/**
	 * Enter-mode progress thresholds to advance beats after the chart has landed.
	 * Tuned for three beats on the combined sticky stage.
	 */
	const BEAT_THRESHOLDS = [0.48, 0.7];

	const progress = $derived.by(() => {
		void scrollY.current;
		const vh = innerHeight.current;
		const id = section.slug;
		if (!id || typeof document === 'undefined' || vh == null || vh <= 0) return 0;
		const el = document.getElementById(id);
		if (!el) return 0;
		const rect = el.getBoundingClientRect();
		const range = Math.max(1, el.offsetHeight - vh);
		const traveled = vh - rect.top;
		const total = range + vh;
		return Math.min(1, Math.max(0, traveled / total));
	});

	const beatIndex = $derived.by(() => {
		const n = beats.length;
		if (n <= 1) return 0;
		const limits = BEAT_THRESHOLDS.slice(0, n - 1);
		let i = 0;
		for (let t = 0; t < limits.length; t++) {
			if (progress >= limits[t]!) i = t + 1;
		}
		return i;
	});

	const active = $derived(beats[beatIndex] ?? section);

	/** Shared bar scale across beats so 68% stays the full-width reference. */
	const chartScaleMax = $derived.by(() => {
		let top = 0;
		for (const beat of beats) {
			for (const bar of beat.bars ?? []) {
				top = Math.max(top, Number(bar.value) || 0);
			}
		}
		return top || 1;
	});

	const BODY_MARKS = $derived.by((): MarkSpec[] => {
		const marks: MarkSpec[] = [...numberMarks(active.body)];
		if (active.slug === 'comfort-volunteering') {
			marks.unshift(
				{ phrase: 'Walls', tone: 'bold' },
				{ phrase: 'Jelks & Drew', tone: 'olive' }
			);
		} else {
			marks.unshift({ phrase: 'Griffin', tone: 'oxblood' });
		}
		return marks;
	});

	/** Hide credit + corner quotes until Experiment → chart morph has finished. */
	const bridgeDone = $derived(experimentBridge.p >= 0.995);
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	width="wide"
	source={bridgeDone ? active.source : undefined}
	animatePanel={false}
	progressMode="enter"
	narrowMode="pin"
	panelAlign={isNarrow.current ? 'start' : 'center'}
>
	{#snippet decor()}
		<div class="flourish flourish--tl">
			<DrawSquiggle
				drive="progress"
				shape="positiveTl"
				stroke="#5D6844"
				width="clamp(14rem, 32vw, 24rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>

		{#if bridgeDone && active.quotes?.length}
			{#key active.slug}
				<CyclingQuote quotes={active.quotes} placement="corner" />
			{/key}
		{/if}
	{/snippet}

	<div
		class="positive"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-body-at={revealBodyAt}
		style:--reveal-chart-at={revealChartAt}
	>
		<div class="positive__header-slot" aria-hidden="true"></div>

		{#if active.body}
			<div class="positive__body-slot">
				{#key active.slug}
					<p class="positive__body lead" in:fade={{ duration: 280 }}>
						<RichText text={active.body} marks={BODY_MARKS} />
					</p>
				{/key}
			</div>
		{/if}

		<div class="positive__chart">
			<ChartBars
				title={active.chart_title}
				label={active.chart_label}
				bars={active.bars}
				avatars
				quotedTitle
				scaleMax={chartScaleMax}
			/>
		</div>
	</div>
</SectionShell>

<style>
	.flourish {
		position: absolute;
		pointer-events: none;
		z-index: 0;
	}

	.flourish--tl {
		top: clamp(3.5rem, 8vh, 6rem);
		left: 0;
	}

	.positive {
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

	.positive__header-slot {
		height: 2.85rem;
		width: 100%;
		flex-shrink: 0;
	}

	.positive__body-slot {
		position: relative;
		width: min(100%, var(--column));
		min-height: 4.5rem;
	}

	.positive__body {
		margin: 0;
		width: 100%;
		text-align: left;
		text-wrap: pretty;
		opacity: var(--in-body);
		transform: translate3d(0, calc((1 - var(--in-body)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	/* Story-name accents as ink (not the rectangular highlighter used elsewhere). */
	.positive__body :global(.mark--oxblood) {
		background: none;
		color: var(--color-oxblood);
		padding: 0;
	}

	.positive__body :global(.mark--olive) {
		background: none;
		color: var(--color-olive);
		padding: 0;
		font-weight: var(--fw-bold);
	}

	.positive__body :global(.mark--bold) {
		font-weight: var(--fw-bold);
	}

	.positive__chart {
		width: min(100%, var(--column));
		opacity: var(--in-chart);
		transform: translate3d(0, calc((1 - var(--in-chart)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	@media (prefers-reduced-motion: reduce) {
		.positive__body,
		.positive__chart {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}

	@media (max-width: 720px) {
		.flourish--tl {
			display: none;
		}

		/* Stretch shell so margin-top: auto can pin the chart in the sticky viewport. */
		:global(.stage--narrow-pin .shell__inner:has(.positive)) {
			flex: 1;
			min-height: 0;
		}

		.positive {
			flex: 1;
			min-height: 0;
			gap: var(--space-3);
			/* Clear the fixed info/quote chips when the chart is bottom-pinned. */
			padding-bottom: calc(2.65rem + max(0.75rem, env(safe-area-inset-bottom, 0px)) + 0.35rem);
		}

		.positive__header-slot {
			height: 2.5rem;
			margin-bottom: var(--space-5);
		}

		.positive__body-slot {
			min-height: 0;
			flex-shrink: 0;
		}

		.positive__body {
			font-size: clamp(1.05rem, 0.95rem + 0.4vw, 1.25rem);
		}

		/* Chart dek (subtitle under the statement) — hide on mobile for space. */
		.positive__chart {
			margin-top: auto;
			flex-shrink: 0;
		}

		.positive__chart :global(.chart__label) {
			display: none;
		}

		.positive__chart :global(.chart--avatars) {
			padding: var(--space-3);
		}

		.positive__chart :global(.chart__header) {
			margin-bottom: var(--space-3);
		}

		.positive__chart :global(.chart--avatars .chart__rows) {
			gap: 0.75rem;
		}
	}
</style>
