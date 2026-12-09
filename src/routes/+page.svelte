<script lang="ts">
	import type { DecorName } from '#lib/components/shared/Decor.svelte';
	import Footer from '#lib/components/shared/Footer.svelte';
	import Nav from '#lib/components/shared/Nav.svelte';
	import StoryProgressBar from '#lib/components/shared/StoryProgressBar.svelte';
	import FixedSource from '#lib/components/shared/FixedSource.svelte';
	import SectionDebug from '#lib/components/shared/SectionDebug.svelte';
	import ExperimentChartBridge from '#lib/components/shared/ExperimentChartBridge.svelte';
	import SquiggleDivider from '#lib/components/shared/SquiggleDivider.svelte';
	import SurveyHeader from '#lib/components/shared/SurveyHeader.svelte';
	import TypologyFocusBridge from '#lib/components/shared/TypologyFocusBridge.svelte';
	import Hero from '#lib/components/Section1/Hero.svelte';
	import ExperimentSetup from '#lib/components/Section8/ExperimentSetup.svelte';
	import PositiveDifference from '#lib/components/Section9/PositiveDifference.svelte';
	import { slideFor } from '#lib/components/slides.ts';
	import { resolveSectionLayout } from '#lib/content/layoutTypes.ts';
	import { assetUrl } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const copy = $derived(data.copy);
	const title = $derived(copy.site_title ?? 'StoryCorps Companion');
	const sections = $derived(copy.sections ?? []);

	const hero = $derived(data.layout?.sections?.hero?.media);
	const heroMedia = $derived({
		mp4: assetUrl(hero?.src || '/media/hero/hero-loop.mp4'),
		webm: assetUrl(hero?.srcWebm || '/media/hero/hero-loop.webm'),
		poster: assetUrl(hero?.poster || '/media/hero/hero-poster.jpg')
	});

	/** "Quantitative Survey" banner reuses the methods column title. */
	const surveyTitle = $derived(
		sections.find((s) => s.slug === 'methods')?.columns?.[0]?.title ?? 'Quantitative Survey'
	);

	/** Flourish drawn above a section (on cream) — keyed by slug. */
	const DIVIDER_BEFORE: Record<string, DecorName> = {};

	const DIRECT_SLIDES = new Set(['hero', 'experiment-setup', 'positive-difference']);
	/** Folded into PositiveDifference as later scroll beats (no own sticky stage). */
	const FOLDED_SLIDES = new Set(['community-involvement', 'comfort-volunteering']);

	const surveySteps = $derived(
		['community-involvement', 'comfort-volunteering']
			.map((slug) => sections.find((s) => s.slug === slug))
			.filter((s): s is NonNullable<typeof s> => !!s)
	);

	/** Cycle seed for mobile between-slide squiggles (skips folded beats). */
	const dividerIndexBySlug = $derived.by(() => {
		const map = new Map<string, number>();
		let n = 0;
		for (const section of sections) {
			const slug = section.slug;
			if (!slug || FOLDED_SLIDES.has(slug)) continue;
			const resolved = resolveSectionLayout(data.layout, section);
			if (resolved.squiggleBefore) {
				map.set(slug, n);
				n += 1;
			}
		}
		return map;
	});
</script>

<svelte:head>
	<title>{title}</title>
	{#if copy.site_description}
		<meta name="description" content={copy.site_description} />
	{/if}
</svelte:head>

<Nav nav={copy.nav} />
<FixedSource />
<SectionDebug />
<TypologyFocusBridge />
<SurveyHeader title={surveyTitle} />
<ExperimentChartBridge />

<main>
	{#each sections as section (section.id ?? section.slug)}
		{@const slug = section.slug}
		{@const resolved = resolveSectionLayout(data.layout, section)}
		{@const height = resolved.stage.height}

		{#if slug === 'hero'}
			<Hero {section} {height} media={heroMedia} />
		{/if}
	{/each}

	<div class="story-progress-region">
		<StoryProgressBar />

		{#each sections as section (section.id ?? section.slug)}
			{@const slug = section.slug}
			{@const divider = slug ? DIVIDER_BEFORE[slug] : undefined}
			{@const resolved = resolveSectionLayout(data.layout, section)}
			{@const height = resolved.stage.height}
			{@const Slide = slug && DIRECT_SLIDES.has(slug) ? undefined : slideFor(section)}
			{@const squiggleIndex = slug ? dividerIndexBySlug.get(slug) : undefined}

			{#if slug === 'hero' || (slug && FOLDED_SLIDES.has(slug))}
				<!-- Hero above; folded beats live in PositiveDifference. -->
			{:else}
				{#if resolved.squiggleBefore && squiggleIndex != null}
					<SquiggleDivider
						index={squiggleIndex}
						variant={resolved.squiggle.variant}
						tone={resolved.squiggle.tone}
					/>
				{/if}

				{#if slug === 'experiment-setup'}
					<ExperimentSetup {section} {height} {divider} />
				{:else if slug === 'positive-difference'}
					<PositiveDifference {section} steps={surveySteps} {height} {divider} />
				{:else if Slide}
					<Slide {section} {height} {divider} />
				{/if}
			{/if}
		{/each}
	</div>
</main>

<Footer />

<style>
	.story-progress-region {
		position: relative;
	}
</style>
