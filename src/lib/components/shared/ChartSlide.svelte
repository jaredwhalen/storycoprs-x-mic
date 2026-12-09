<script lang="ts">
	import type { DecorName } from '#lib/components/shared/Decor.svelte';
	import Decor from '#lib/components/shared/Decor.svelte';
	import ChartBars from '#lib/components/shared/ChartBars.svelte';
	import QuoteList from '#lib/components/shared/QuoteList.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import { numberMarks } from '#lib/content/rich.ts';
	import { SURVEY_HEADER_SLUGS } from '#lib/surveyBridge.svelte.ts';
	import type { SlideProps } from './slide.ts';

	let {
		section,
		height,
		divider,
		flourish
	}: SlideProps & {
		/** Corner / edge flourish for this chart slide. */
		flourish?: {
			name: DecorName;
			top?: string;
			right?: string;
			bottom?: string;
			left?: string;
			flip?: boolean;
			width?: string;
		};
	} = $props();

	const showSurveyHeaderSlot = $derived(
		SURVEY_HEADER_SLUGS.includes(
			section.slug as (typeof SURVEY_HEADER_SLUGS)[number]
		)
	);
</script>

<SectionShell slug={section.slug} {height} {divider} source={section.source}>
	{#snippet decor()}
		{#if flourish}
			<Decor
				name={flourish.name}
				top={flourish.top}
				right={flourish.right}
				bottom={flourish.bottom}
				left={flourish.left}
				flip={flourish.flip}
				width={flourish.width ?? 'clamp(8rem, 18vw, 16rem)'}
				hideOnMobile
			/>
		{:else}
			<Decor name="wave-olive-bl" bottom="0" left="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
		{/if}
	{/snippet}
	{#if showSurveyHeaderSlot}
		<!-- Clearance for the pinned Quantitative Survey header across survey chart slides. -->
		<div class="chart-slide__header-slot" aria-hidden="true"></div>
	{/if}
	<p class="lead">
		<RichText text={section.body} marks={numberMarks(section.body)} />
	</p>
	<ChartBars title={section.chart_title} bars={section.bars} />
	<QuoteList quotes={section.quotes} />
</SectionShell>

<style>
	.chart-slide__header-slot {
		height: 2.85rem;
		width: 100%;
		flex-shrink: 0;
	}
</style>
