<script lang="ts">
	import ChartBars from '#lib/components/ChartBars.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import PlaceholderMedia from '#lib/components/PlaceholderMedia.svelte';
	import QuoteBubble from '#lib/components/QuoteBubble.svelte';
	import RegionalPicker from '#lib/components/RegionalPicker.svelte';
	import Section from '#lib/components/Section.svelte';
	import StatCallout from '#lib/components/StatCallout.svelte';
	import TypologyCards from '#lib/components/TypologyCards.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const copy = $derived(data.copy);
	const nav = $derived(copy.nav ?? {});
	const sections = $derived(copy.sections ?? []);
</script>

<svelte:head>
	<title>{copy.site_title ?? 'StoryCorps Companion Microsite'}</title>
	<meta name="description" content={copy.site_description ?? ''} />
</svelte:head>

<Nav
	watchLabel={nav.watch_label}
	watchHref={nav.watch_href}
	downloadLabel={nav.download_label}
	downloadHref={nav.download_href}
/>

<main>
	{#each sections as section (section.id ?? section.slug)}
		<Section
			id={section.id}
			slug={section.slug}
			headline={section.headline}
			source={section.source}
			background={Boolean(section.background)}
		>
			{#if section.role === 'hero'}
				{#if section.dek}
					<p class="placeholder-copy">{section.dek}</p>
				{/if}
				<div class="hero-media">
					<PlaceholderMedia
						kind="video"
						label={section.media_note ?? '[Placeholder: hero video loop]'}
						aspect="16 / 9"
						tone="charcoal"
					/>
				</div>
			{:else if section.role === 'stat'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				<StatCallout value={section.stat_value} label={section.stat_label} size="xl" />
			{:else if section.role === 'typology'}
				<TypologyCards cards={section.cards ?? []} intro={section.body} />
			{:else if section.role === 'quotes' || section.role === 'quote_feature'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				{#if section.background}
					<div class="bg-slot">
						<PlaceholderMedia
							kind="bg"
							label="[Placeholder: section background image]"
							aspect="21 / 6"
							tone="olive"
						/>
					</div>
				{/if}
				<div class="quotes">
					{#each section.quotes ?? [] as quote, i (quote.text ?? i)}
						<QuoteBubble
							text={quote.text}
							attribution={quote.attribution}
							side={quote.side}
							featured={Boolean(quote.featured)}
						/>
					{/each}
				</div>
			{:else if section.role === 'stats_pair'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				<div class="stats-pair">
					<StatCallout value={section.stat_value} label={section.stat_label} size="lg" />
					<StatCallout
						value={section.stat_value_secondary}
						label={section.stat_label_secondary}
						size="lg"
					/>
				</div>
			{:else if section.role === 'columns'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				<ul class="columns">
					{#each section.columns ?? [] as col, i (col.title ?? i)}
						<li>
							<h3>{col.title ?? '[Placeholder: method]'}</h3>
							<p class="placeholder-copy">{col.body ?? '[Placeholder: method description]'}</p>
						</li>
					{/each}
				</ul>
			{:else if section.role === 'experiment_cards'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				<ul class="experiment">
					{#each section.cards ?? [] as card (card.id ?? card.label)}
						<li>
							<a class="experiment__card" href={card.href && card.href.startsWith('http') ? card.href : '#'}>
								<PlaceholderMedia
									kind="image"
									label={card.media ?? '[Placeholder: experiment still]'}
									aspect="4 / 3"
									tone="stone"
								/>
								<span>{card.label ?? '[Placeholder: card]'}</span>
							</a>
						</li>
					{/each}
				</ul>
			{:else if section.role === 'chart'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				<ChartBars title={section.chart_title ?? section.headline} bars={section.bars ?? []} />
				<div class="quotes">
					{#each section.quotes ?? [] as quote, i (quote.text ?? i)}
						<QuoteBubble
							text={quote.text}
							attribution={quote.attribution}
							side={quote.side}
							featured={Boolean(quote.featured)}
						/>
					{/each}
				</div>
			{:else if section.role === 'regional'}
				<RegionalPicker markets={section.markets ?? []} intro={section.body} />
			{:else if section.role === 'close'}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				{#if section.background}
					<div class="bg-slot">
						<PlaceholderMedia
							kind="bg"
							label="[Placeholder: closing background image]"
							aspect="21 / 6"
							tone="oxblood"
						/>
					</div>
				{/if}
				<p class="placeholder-copy" id="download-report">
					{section.cta_note ?? '[Placeholder: report download CTA]'}
				</p>
				<a class="btn" href={section.cta_href || '#'}>{section.cta_label ?? 'Download the report'}</a>
			{:else}
				{#if section.body}
					<p class="placeholder-copy">{section.body}</p>
				{/if}
				<p class="placeholder-copy">[Placeholder: unknown section role — {section.role}]</p>
			{/if}
		</Section>
	{/each}
</main>

<style>
	.hero-media {
		margin-top: 0.5rem;
	}

	.quotes {
		display: grid;
		gap: 1rem;
	}

	.stats-pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 1.5rem;
	}

	.columns {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 1rem;
	}

	.columns h3 {
		margin: 0 0 0.4rem;
		font-size: 1.05rem;
	}

	.experiment {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
		gap: 0.85rem;
	}

	.experiment__card {
		display: grid;
		gap: 0.5rem;
		text-decoration: none;
		color: inherit;
		font-weight: 600;
	}

	.bg-slot {
		margin-bottom: 0.5rem;
		opacity: 0.85;
	}
</style>
