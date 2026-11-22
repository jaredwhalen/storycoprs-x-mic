<script lang="ts">
	import ChartBars from '#lib/components/ChartBars.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import PlaceholderMedia from '#lib/components/PlaceholderMedia.svelte';
	import QuoteBubble from '#lib/components/QuoteBubble.svelte';
	import RegionalPicker from '#lib/components/RegionalPicker.svelte';
	import StatCallout from '#lib/components/StatCallout.svelte';
	import TypologyCards from '#lib/components/TypologyCards.svelte';
	import ChapterBlock from '#lib/components/scrolly/ChapterBlock.svelte';
	import FullBleedMedia from '#lib/components/scrolly/FullBleedMedia.svelte';
	import ScrollyStage from '#lib/components/scrolly/ScrollyStage.svelte';
	import SquiggleDivider from '#lib/components/scrolly/SquiggleDivider.svelte';
	import StickyPanel from '#lib/components/scrolly/StickyPanel.svelte';
	import { resolveSectionLayout } from '../lib/content/layoutTypes.ts';
	import type { Section } from '../lib/content/types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const copy = $derived(data.copy);
	const layoutConfig = $derived(data.layout);
	const nav = $derived(copy.nav ?? {});
	const sections = $derived(copy.sections ?? []);

	function mediaLabel(section: Section): string {
		if (section.media_note) return section.media_note;
		if (section.role === 'hero') return '[Placeholder: hero video loop]';
		if (section.role === 'close') return '[Placeholder: closing background image]';
		return '[Placeholder: section background image]';
	}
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

<main class="tale">
	{#each sections as section, i (section.id ?? section.slug)}
		{@const resolved = resolveSectionLayout(layoutConfig, section)}
		{#if resolved.squiggleBefore}
			<SquiggleDivider
				index={resolved.squiggle.index ?? i}
				variant={resolved.squiggle.variant}
				tone={resolved.squiggle.tone}
			/>
		{/if}

		{#if resolved.treatment === 'stage'}
			<ScrollyStage
				id={section.id}
				slug={section.slug}
				height={resolved.stage.height}
				mode={resolved.stage.mode}
				class={resolved.stageClass}
			>
				{#snippet background()}
					{#if resolved.media}
						<FullBleedMedia
							kind={resolved.media.kind}
							label={mediaLabel(section)}
							tone={resolved.media.tone}
							overlay={resolved.media.overlay}
							blend={resolved.media.blend}
							src={resolved.media.src}
							srcWebm={resolved.media.srcWebm}
							poster={resolved.media.poster}
						/>
					{:else if resolved.accent}
						<div class={['accent', `accent--${resolved.accent}`]} aria-hidden="true"></div>
					{/if}
				{/snippet}
				{#snippet children(progress)}
					<StickyPanel
						tone={resolved.panel.tone}
						align={resolved.panel.align}
						width={resolved.panel.width}
					>
						{#if section.role === 'hero'}
							<h1 class="hero-title">{section.headline}</h1>
							{#if section.dek}
								<p class="hero-dek placeholder-copy">{section.dek}</p>
							{/if}
							{#if section.source}
								<p class="source-note hero-source">{section.source}</p>
							{/if}
						{:else if section.role === 'stat'}
							{#if section.headline}
								<p class="stage-kicker">{section.headline}</p>
							{/if}
							{#if section.body}
								<p class="placeholder-copy stage-lead">{section.body}</p>
							{/if}
							<StatCallout value={section.stat_value} label={section.stat_label} size="xl" />
							{#if section.source}
								<p class="source-note">{section.source}</p>
							{/if}
						{:else if section.role === 'stats_pair'}
							{#if section.headline}
								<h2>{section.headline}</h2>
							{/if}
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
							{#if section.source}
								<p class="source-note">{section.source}</p>
							{/if}
						{:else if section.role === 'chart'}
							{#if section.headline}
								<h2 class="chart-stage-title">{section.headline}</h2>
							{/if}
							{#if section.body}
								<p class="placeholder-copy stage-lead">{section.body}</p>
							{/if}
							<ChartBars
								title={section.chart_title ?? section.headline}
								bars={section.bars ?? []}
								{progress}
								scrollTied={resolved.chart.scrollTied}
							/>
							{#if (section.quotes ?? []).length}
								<div
									class="quotes quotes--compact"
									style:opacity={Math.min(1, Math.max(0, (progress - 0.35) / 0.35))}
								>
									{#each section.quotes ?? [] as quote, qi (quote.id ?? qi)}
										<QuoteBubble
											text={quote.text}
											attribution={quote.attribution}
											side={quote.side}
											featured={Boolean(quote.featured)}
										/>
									{/each}
								</div>
							{/if}
							{#if section.source}
								<p class="source-note">{section.source}</p>
							{/if}
						{:else if section.role === 'quotes' || section.role === 'quote_feature'}
							{#if section.headline}
								<h2 class={resolved.textOnMedia ? 'on-media-title' : undefined}>{section.headline}</h2>
							{/if}
							{#if section.body}
								<p
									class={[
										'placeholder-copy',
										resolved.textOnMedia && 'on-media-copy'
									]}
								>
									{section.body}
								</p>
							{/if}
							<div class="quotes" style:opacity={0.45 + progress * 0.55}>
								{#each section.quotes ?? [] as quote, qi (quote.id ?? qi)}
									<QuoteBubble
										text={quote.text}
										attribution={quote.attribution}
										side={quote.side}
										featured={Boolean(quote.featured)}
									/>
								{/each}
							</div>
							{#if section.source}
								<p
									class={['source-note', resolved.textOnMedia && 'on-media-source']}
								>
									{section.source}
								</p>
							{/if}
						{:else if section.role === 'close'}
							{#if section.headline}
								<h2 class={resolved.textOnMedia ? 'on-media-title' : undefined}>{section.headline}</h2>
							{/if}
							{#if section.body}
								<p
									class={[
										'placeholder-copy',
										resolved.textOnMedia && 'on-media-copy'
									]}
								>
									{section.body}
								</p>
							{/if}
							<p
								class={['placeholder-copy', resolved.textOnMedia && 'on-media-copy']}
								id="download-report"
							>
								{section.cta_note ?? '[Placeholder: report download CTA]'}
							</p>
							<a class="btn" href={section.cta_href || '#'}
								>{section.cta_label ?? 'Download the report'}</a
							>
							{#if section.source}
								<p
									class={['source-note', resolved.textOnMedia && 'on-media-source']}
								>
									{section.source}
								</p>
							{/if}
						{:else}
							{#if section.headline}
								<h2 class={resolved.textOnMedia ? 'on-media-title' : undefined}>{section.headline}</h2>
							{/if}
							{#if section.body}
								<p
									class={[
										'placeholder-copy',
										resolved.textOnMedia && 'on-media-copy'
									]}
								>
									{section.body}
								</p>
							{/if}
							<p class="placeholder-copy">[Placeholder: unknown section role — {section.role}]</p>
						{/if}
					</StickyPanel>
				{/snippet}
			</ScrollyStage>
		{:else}
			<ChapterBlock
				id={section.id}
				slug={section.slug}
				headline={section.headline}
				source={section.source}
			>
				{#if section.role === 'typology'}
					<TypologyCards cards={section.cards ?? []} intro={section.body} />
				{:else if section.role === 'quotes' || section.role === 'quote_feature'}
					{#if section.body}
						<p class="placeholder-copy reveal-child">{section.body}</p>
					{/if}
					<div class="quotes">
						{#each section.quotes ?? [] as quote, qi (quote.id ?? qi)}
							<QuoteBubble
								text={quote.text}
								attribution={quote.attribution}
								side={quote.side}
								featured={Boolean(quote.featured)}
							/>
						{/each}
					</div>
				{:else if section.role === 'columns'}
					{#if section.body}
						<p class="placeholder-copy reveal-child">{section.body}</p>
					{/if}
					<ul class="columns">
						{#each section.columns ?? [] as col, ci (col.id ?? ci)}
							<li>
								<h3>{col.title ?? '[Placeholder: method]'}</h3>
								<p class="placeholder-copy">{col.body ?? '[Placeholder: method description]'}</p>
							</li>
						{/each}
					</ul>
				{:else if section.role === 'experiment_cards'}
					{#if section.body}
						<p class="placeholder-copy reveal-child">{section.body}</p>
					{/if}
					<ul class="experiment">
						{#each section.cards ?? [] as card (card.id ?? card.label)}
							<li>
								<a
									class="experiment__card"
									href={card.href && card.href.startsWith('http') ? card.href : '#'}
								>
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
				{:else if section.role === 'regional'}
					<RegionalPicker markets={section.markets ?? []} intro={section.body} />
				{:else}
					{#if section.body}
						<p class="placeholder-copy">{section.body}</p>
					{/if}
					<p class="placeholder-copy">[Placeholder: unknown section role — {section.role}]</p>
				{/if}
			</ChapterBlock>
		{/if}
	{/each}
</main>

<style>
	.tale {
		display: block;
		/* Continuous cream river — sections float on one surface */
		background: transparent;
		overflow-x: clip;
	}

	.hero-title {
		margin: 0 0 1rem;
		max-width: 16ch;
		font-size: clamp(2.1rem, 5.5vw, 3.8rem);
		line-height: 1.08;
		color: var(--color-cream);
		text-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
	}

	.hero-dek {
		max-width: 36ch;
		font-size: clamp(1.05rem, 2vw, 1.25rem);
		color: color-mix(in srgb, var(--color-cream) 82%, transparent) !important;
	}

	.hero-source {
		margin-top: 1.5rem;
		color: color-mix(in srgb, var(--color-cream) 55%, transparent);
	}

	.on-media-title {
		color: var(--color-cream);
		text-shadow: 0 6px 24px rgba(0, 0, 0, 0.3);
	}

	.on-media-copy {
		color: color-mix(in srgb, var(--color-cream) 80%, transparent) !important;
	}

	.on-media-source {
		color: color-mix(in srgb, var(--color-cream) 55%, transparent);
	}

	.stage-kicker {
		margin: 0 0 0.75rem;
		font-size: 0.95rem;
		letter-spacing: 0.02em;
		opacity: 0.75;
	}

	.stage-lead {
		margin-inline: auto;
		max-width: 42ch;
	}

	.chart-stage-title {
		margin: 0 0 0.75rem;
		font-size: clamp(1.4rem, 3vw, 2rem);
		max-width: 28ch;
		margin-inline: auto;
	}

	/* Soft accents only — never opaque slide fills */
	.accent {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.accent--stat {
		background: radial-gradient(
			ellipse 55% 45% at 50% 42%,
			rgba(126, 43, 43, 0.1),
			transparent 70%
		);
	}

	.accent--pair {
		background:
			radial-gradient(ellipse 40% 40% at 22% 45%, rgba(79, 98, 84, 0.1), transparent 68%),
			radial-gradient(ellipse 36% 36% at 78% 55%, rgba(126, 43, 43, 0.07), transparent 65%);
	}

	.accent--chart {
		background: radial-gradient(
			ellipse 50% 42% at 50% 40%,
			rgba(79, 98, 84, 0.08),
			transparent 72%
		);
	}

	.quotes {
		display: grid;
		gap: 1rem;
		width: min(100%, 40rem);
		margin-inline: auto;
	}

	.quotes--compact {
		margin-top: 1rem;
	}

	.stats-pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 1.5rem;
		margin-top: 0.5rem;
	}

	.columns {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 1.25rem;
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

	:global(.stage--stat .stat__value) {
		justify-self: center;
	}

	:global(.stage--stat .stat) {
		margin-inline: auto;
		justify-items: center;
		text-align: center;
	}

	:global(.stage--stat .stat__label) {
		max-width: 28ch;
	}
</style>
