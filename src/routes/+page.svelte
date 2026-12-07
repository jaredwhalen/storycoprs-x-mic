<script lang="ts">
	import ChartBars from '#lib/components/ChartBars.svelte';
	import Decor, { type DecorName } from '#lib/components/Decor.svelte';
	import ExperimentCards from '#lib/components/ExperimentCards.svelte';
	import MethodColumns from '#lib/components/MethodColumns.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import QuoteList from '#lib/components/QuoteList.svelte';
	import RegionalPicker from '#lib/components/RegionalPicker.svelte';
	import RichText from '#lib/components/RichText.svelte';
	import ScrollyStage from '#lib/components/ScrollyStage.svelte';
	import SectionShell from '#lib/components/SectionShell.svelte';
	import StatCallout from '#lib/components/StatCallout.svelte';
	import TypologyCards from '#lib/components/TypologyCards.svelte';
	import { resolveSectionLayout } from '#lib/content/layoutTypes.ts';
	import { numberMarks, type MarkSpec } from '#lib/content/rich.ts';
	import type { Section } from '#lib/content/types.ts';
	import { assetUrl } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const copy = $derived(data.copy);
	const title = $derived(copy.site_title ?? 'StoryCorps Companion');
	const sections = $derived(copy.sections ?? []);

	const hero = $derived(data.layout?.sections?.hero?.media);
	const heroMp4 = $derived(assetUrl(hero?.src || '/media/hero/hero-loop.mp4'));
	const heroWebm = $derived(assetUrl(hero?.srcWebm || '/media/hero/hero-loop.webm'));
	const heroPoster = $derived(assetUrl(hero?.poster || '/media/hero/hero-poster.jpg'));

	/** "Quantitative Survey" chip in the experiment section reuses the methods column title. */
	const surveyTitle = $derived(
		sections.find((s) => s.slug === 'methods')?.columns?.[0]?.title
	);

	/** Emphasis / pills applied to plain ArchieML strings by phrase. */
	const HERO_MARKS: MarkSpec[] = [
		{ phrase: '26 videos', tone: 'bold' },
		{ phrase: 'volunteering as an accessible and meaningful way to connect', tone: 'bold' }
	];
	const PARTS_MARKS: MarkSpec[] = [
		{ phrase: 'a sense of shared responsibility', tone: 'charcoal' },
		{ phrase: 'opportunities to meet', tone: 'oxblood' },
		{ phrase: 'feeling part of a community', tone: 'olive' }
	];
	const FOCUS_MARKS: MarkSpec[] = [
		{ phrase: 'Uncertain', tone: 'uncertain' },
		{ phrase: 'Obstructed', tone: 'obstructed' }
	];

	/** Flourish drawn above a section (on cream) — keyed by slug. */
	const DIVIDER_BEFORE: Record<string, DecorName> = {
		'learn-across-difference': 'divider-wave-top',
		typology: 'divider-olive-single-teardrop',
		methods: 'divider-wave-top',
		'regional-markets': 'divider-olive-single-teardrop'
	};

	function splitWidth(section: Section): { a: number; b: number } {
		const a = Number.parseFloat(section.stat_value ?? '') || 0;
		const b = Number.parseFloat(section.stat_value_secondary ?? '') || 0;
		return { a, b };
	}
</script>

<svelte:head>
	<title>{title}</title>
	{#if copy.site_description}
		<meta name="description" content={copy.site_description} />
	{/if}
</svelte:head>

<Nav nav={copy.nav} />

<main>
	{#each sections as section (section.id ?? section.slug)}
		{@const slug = section.slug}
		{@const divider = slug ? DIVIDER_BEFORE[slug] : undefined}
		{@const resolved = resolveSectionLayout(data.layout, section)}
		{@const height = resolved.stage.height}

		{#if section.role === 'hero'}
			<ScrollyStage id={slug} {height} class="hero">
				{#snippet backdrop()}
					<div class="hero__media" style:--poster="url({heroPoster})">
						<video autoplay muted loop playsinline preload="metadata" poster={heroPoster}>
							<source src={heroWebm} type="video/webm" />
							<source src={heroMp4} type="video/mp4" />
						</video>
					</div>
					<div class="hero__overlay"></div>
					<Decor
						name="corner-lower-right-olive"
						top="28%"
						left="8%"
						width="clamp(8rem, 18vw, 16rem)"
						flip
						hideOnMobile
					/>
				{/snippet}
				<div class="hero__inner">
					<h1 class="hero__title">{section.headline}</h1>
					<p class="hero__body">
						<RichText text={section.body} marks={HERO_MARKS} />
					</p>
					<div class="hero__divider" aria-hidden="true">
						<Decor name="divider-olive-double-teardrop" inline />
					</div>
				</div>
			</ScrollyStage>
		{:else if section.role === 'stat'}
			<SectionShell {slug} {height} {divider} source={section.source}>
				{#snippet decor()}
					<Decor name="spiral-oxblood-tr" top="0" right="0" width="clamp(10rem, 22vw, 20rem)" hideOnMobile />
					<Decor name="wave-olive-bl" bottom="0" left="0" width="clamp(10rem, 22vw, 20rem)" hideOnMobile />
				{/snippet}
				<StatCallout value={section.stat_value} label={section.stat_label} tone="charcoal" />
				{#if section.body}
					<div class="stat-box highlight-box lead">
						<p>{section.body}</p>
					</div>
				{/if}
			</SectionShell>
		{:else if section.role === 'typology'}
			<SectionShell {slug} {height} {divider} width="wide" source={section.source}>
				{#snippet decor()}
					<Decor name="corner-blue-tr" top="0" right="0" width="clamp(8rem, 16vw, 15rem)" hideOnMobile />
				{/snippet}
				<p class="column lead">{section.body}</p>
				<TypologyCards cards={section.cards} />
			</SectionShell>
		{:else if section.slug === 'focus-groups'}
			<SectionShell {slug} {height} {divider} width="wide" source={section.source}>
				{#snippet decor()}
					<Decor name="spiral-oxblood-tl" top="0" left="0" width="clamp(10rem, 24vw, 22rem)" hideOnMobile />
				{/snippet}
				<h2 class="focus__title column">
					<RichText text={section.headline} marks={FOCUS_MARKS} />
				</h2>
				<div class="focus__split">
					<p class="lead">{section.body}</p>
					{#if section.background}
						<img
							class="focus__blob"
							src={assetUrl('/media/figma/decor/focus-groups-blob.png')}
							width="698"
							height="706"
							alt="Participants seated in a circle during a focus group conversation"
							loading="lazy"
						/>
					{/if}
				</div>
				<div class="quotes-wrap">
					<QuoteList quotes={section.quotes} interleave />
				</div>
			</SectionShell>
		{:else if section.role === 'stats_pair' && section.slug === 'belonging'}
			{@const split = splitWidth(section)}
			<SectionShell {slug} {height} {divider} source={section.source}>
				{#snippet decor()}
					<Decor name="wave-olive-bl" bottom="0" left="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
					<Decor name="wave-olive-br" bottom="0" right="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
				{/snippet}
				<p class="lead">{section.body}</p>
				{#if section.headline}
					<p class="eyebrow"><span class="chip">{section.headline}</span></p>
				{/if}
				<div class="pair">
					<StatCallout
						size="lg"
						tone="olive"
						value={section.stat_value}
						label={section.stat_label}
					/>
					<StatCallout
						size="lg"
						tone="charcoal"
						value={section.stat_value_secondary}
						label={section.stat_label_secondary}
					/>
				</div>
				<div
					class="split"
					role="img"
					aria-label="{section.stat_value} {section.stat_label}; {section.stat_value_secondary} {section.stat_label_secondary}"
				>
					<span class="split__a" style:flex-grow={split.a}></span>
					<span class="split__b" style:flex-grow={split.b}></span>
				</div>
			</SectionShell>
		{:else if section.role === 'stats_pair'}
			<SectionShell {slug} {height} {divider} source={section.source}>
				{#snippet decor()}
					<Decor name="wave-olive-bl" bottom="0" left="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
					<Decor name="wave-olive-br" bottom="0" right="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
				{/snippet}
				<p class="lead">
					<RichText text={section.body} marks={PARTS_MARKS} />
				</p>
				<div class="pair">
					<StatCallout
						size="lg"
						tone="olive"
						value={section.stat_value}
						label={section.stat_label}
					/>
					<StatCallout
						size="lg"
						tone="oxblood"
						value={section.stat_value_secondary}
						label={section.stat_label_secondary}
					/>
				</div>
			</SectionShell>
		{:else if section.role === 'columns'}
			<SectionShell {slug} {height} {divider} width="wide" source={section.source}>
				<div class="column stack">
					<h2>{section.headline}</h2>
					<p class="lead">{section.body}</p>
				</div>
				<MethodColumns columns={section.columns} />
			</SectionShell>
		{:else if section.role === 'experiment_cards'}
			<SectionShell {slug} {height} {divider} width="wide" source={section.source}>
				<div class="column stack">
					{#if surveyTitle}
						<p><span class="chip">{surveyTitle}</span></p>
					{/if}
					<p class="lead">{section.body}</p>
				</div>
				<ExperimentCards cards={section.cards} />
			</SectionShell>
		{:else if section.role === 'chart'}
			<SectionShell {slug} {height} {divider} source={section.source}>
				{#snippet decor()}
					{#if slug === 'positive-difference'}
						<Decor name="corner-blue-tr" top="0" right="0" width="clamp(8rem, 16vw, 15rem)" hideOnMobile />
					{:else if slug === 'community-involvement'}
						<Decor name="spiral-oxblood-tr" top="0" right="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
					{:else if slug === 'comfort-volunteering'}
						<Decor name="navy-tall-serpentine" top="2rem" left="0" width="clamp(9rem, 18vw, 16rem)" flip hideOnMobile />
					{:else}
						<Decor name="wave-olive-bl" bottom="0" left="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
					{/if}
				{/snippet}
				<p class="lead">
					<RichText text={section.body} marks={numberMarks(section.body)} />
				</p>
				<ChartBars title={section.chart_title} bars={section.bars} />
				<QuoteList quotes={section.quotes} />
			</SectionShell>
		{:else if section.slug === 'audrey'}
			<SectionShell {slug} {height} {divider} tone="charcoal" width="wide" source={section.source}>
				{#snippet decor()}
					<Decor name="corner-lower-right-olive" right="0" bottom="0" width="clamp(10rem, 22vw, 19rem)" hideOnMobile />
				{/snippet}
				<Decor name="divider-olive-double-teardrop" inline />
				<h2 class="column on-dark">{section.headline}</h2>
				<div class="quotes-wrap">
					<QuoteList quotes={section.quotes} />
				</div>
			</SectionShell>
		{:else if section.slug === 'large-quotes'}
			<SectionShell {slug} {height} {divider} width="wide" source={section.source}>
				{#snippet decor()}
					<Decor name="spiral-oxblood-tr" top="0" right="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
				{/snippet}
				<h2 class="column">{section.headline}</h2>
				<div class="quotes-wrap quotes-wrap--large">
					<QuoteList quotes={section.quotes} />
				</div>
			</SectionShell>
		{:else if section.slug === 'next-steps'}
			<SectionShell {slug} {height} {divider} tone="olive" width="wide" source={section.source}>
				<div class="column stack">
					<h2>{section.headline}</h2>
					<p class="lead">{section.body}</p>
				</div>
				<div class="quotes-wrap">
					<QuoteList quotes={section.quotes} />
				</div>
			</SectionShell>
		{:else if section.role === 'regional'}
			<SectionShell {slug} {height} {divider} width="wide" source={section.source}>
				<p class="column lead">{section.body}</p>
				<RegionalPicker markets={section.markets} />
			</SectionShell>
		{:else if section.role === 'close'}
			<span id="download-report"></span>
			<SectionShell {slug} {height} {divider} tone="charcoal">
				{#snippet decor()}
					<Decor name="corner-lower-right-olive" right="0" bottom="0" width="clamp(10rem, 22vw, 19rem)" hideOnMobile />
					<Decor name="spiral-oxblood-tl" top="0" left="0" width="clamp(10rem, 24vw, 22rem)" hideOnMobile />
				{/snippet}
				<div class="stack close">
					<h2>{section.headline}</h2>
					<p class="lead">{section.body}</p>
					{#if section.cta_label}
						<p>
							<a class="btn" href={section.cta_href || '#download-report'}>
								<img
									src={assetUrl('/media/figma/nav/icon-download.svg')}
									width="24"
									height="24"
									alt=""
								/>
								{section.cta_label}
							</a>
						</p>
					{/if}
				</div>
			</SectionShell>
		{/if}
	{/each}
</main>

<style>
	/* Hero (stage root class is applied inside ScrollyStage) */
	:global(.hero) {
		background: var(--color-charcoal);
		color: var(--color-white);
	}

	.hero__media {
		position: absolute;
		inset: 0;
		background: var(--poster) center / cover no-repeat;
	}

	.hero__media video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hero__overlay {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(90deg, rgba(48, 62, 72, 0.88) 0%, rgba(48, 62, 72, 0.55) 70%, rgba(48, 62, 72, 0.4) 100%),
			rgba(48, 62, 72, 0.25);
	}

	.hero__inner {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		width: min(100%, calc(var(--column) + 2 * var(--gutter)));
		margin-inline: auto;
		padding: var(--space-6) var(--gutter);
		text-align: center;
		z-index: 1;
	}

	.hero__title {
		font-size: var(--fs-h1);
		line-height: 1.15;
		text-shadow: 0 4px 4px rgba(0, 0, 0, 0.25);
	}

	.hero__body {
		font-size: var(--fs-lead);
		line-height: 1.55;
		color: var(--color-cream);
		text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
	}

	.hero__divider {
		width: min(100%, 42rem);
		margin-top: var(--space-4);
		opacity: 0.95;
	}

	.hero__body :global(strong) {
		color: var(--color-white);
	}

	@media (prefers-reduced-motion: reduce) {
		.hero__media video {
			display: none;
		}
	}

	/* Shared section bits */
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	.stack > p,
	.stack > h2 {
		margin: 0;
	}

	.on-dark {
		color: var(--color-cream);
	}

	.eyebrow {
		text-align: center;
	}

	.stat-box {
		position: relative;
		overflow: hidden;
		padding: var(--space-6) var(--space-7);
		padding-right: clamp(var(--space-7), 20vw, 12rem);
		text-wrap: pretty;
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-7) var(--space-6);
		align-items: start;
	}

	.split {
		display: flex;
		height: 1.25rem;
		border-radius: var(--radius-pill);
		overflow: hidden;
		gap: 4px;
	}

	.split__a {
		flex-basis: 0;
		background: var(--color-olive);
	}

	.split__b {
		flex-basis: 0;
		background: var(--color-charcoal);
	}

	.focus__title {
		text-align: center;
	}

	.focus__title :global(.mark) {
		font-size: 0.7em;
		vertical-align: 0.12em;
	}

	.focus__split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 24rem);
		align-items: center;
		gap: var(--space-7);
		width: min(100%, 56rem);
		margin-inline: auto;
	}

	.focus__blob {
		width: 100%;
		height: auto;
	}

	.quotes-wrap {
		width: min(100%, 54rem);
		margin-inline: auto;
	}

	.quotes-wrap--large {
		width: min(100%, 60rem);
	}

	.close {
		align-items: center;
		text-align: center;
	}

	.close h2 {
		font-size: var(--fs-h1);
	}

	@media (max-width: 720px) {
		.pair {
			grid-template-columns: minmax(0, 1fr);
		}

		.focus__split {
			grid-template-columns: minmax(0, 1fr);
		}

		.focus__blob {
			max-width: 22rem;
			margin-inline: auto;
		}

		.stat-box {
			padding: var(--space-5);
		}

		.hero__overlay {
			background: rgba(48, 62, 72, 0.78);
		}
	}
</style>
