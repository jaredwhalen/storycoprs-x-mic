<script lang="ts">
	import Nav from '#lib/components/Nav.svelte';
	import PlaceholderMedia from '#lib/components/PlaceholderMedia.svelte';
	import { mediaLabel, realText } from '../../lib/content/text.ts';
	import { appPath } from '../../lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const copy = $derived(data.copy);
	const nav = $derived(copy.nav ?? {});
	const videos = $derived(data.videos ?? []);
</script>

<svelte:head>
	<title>Videos & materials — {copy.site_title ?? 'StoryCorps Companion'}</title>
</svelte:head>

<Nav
	watchLabel={nav.watch_label}
	watchHref={nav.watch_href}
	downloadLabel={nav.download_label}
	downloadHref={nav.download_href}
/>

<main class="page">
	<header class="page__header">
		<p class="back"><a href={appPath('/')}>← Back to report</a></p>
		<h1>Videos & materials</h1>
	</header>

	<ul class="grid">
		{#each videos as video (video.id ?? video.title)}
			<li class="card">
				<PlaceholderMedia
					kind="video"
					label={mediaLabel(video.poster || video.title, '[Placeholder: video poster]')}
					aspect="16 / 9"
					tone="charcoal"
				/>
				<div class="card__body">
					{#if realText(video.title)}
						<h2>{video.title}</h2>
					{/if}
					{#if realText(video.cluster) || realText(video.variant)}
						<p class="meta">
							{#if realText(video.cluster)}
								{video.cluster}
							{/if}
							{#if realText(video.cluster) && realText(video.variant)}
								·
							{/if}
							{#if realText(video.variant)}
								{video.variant}
							{/if}
						</p>
					{/if}
					{#if realText(video.description)}
						<p>{video.description}</p>
					{/if}
					{#if video.src && /^https?:\/\//.test(video.src)}
						<a class="btn" href={video.src}>Watch</a>
					{:else}
						<span class="btn btn--disabled placeholder-copy" aria-disabled="true"
							>[Placeholder: video link]</span
						>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
</main>

<style>
	.page {
		max-width: var(--content-max);
		margin-inline: auto;
		padding: var(--section-pad-y) var(--section-pad-x);
	}

	.page__header {
		margin-bottom: 2.75rem;
		max-width: 40rem;
	}

	.back {
		margin: 0 0 1rem;
		font-size: 0.9rem;
		letter-spacing: var(--tracking-ui);
	}

	.back a {
		color: var(--color-charcoal);
		text-decoration: none;
	}

	.back a:hover {
		color: var(--color-oxblood);
	}

	h1 {
		margin: 0 0 0.9rem;
		font-family: var(--font-sans);
		font-size: clamp(1.95rem, 4vw, 2.75rem);
		font-weight: 600;
		letter-spacing: var(--tracking-display);
		line-height: var(--leading-display);
	}

	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 1.75rem;
	}

	.card {
		display: grid;
		background: color-mix(in srgb, var(--color-white) 70%, var(--color-pale-stone));
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 12%, transparent);
	}

	.card__body {
		padding: 1.25rem 1.2rem 1.4rem;
		display: grid;
		gap: 0.6rem;
		align-content: start;
	}

	.card__body h2 {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 1.15rem;
		font-weight: 600;
		letter-spacing: var(--tracking-display);
	}

	.meta {
		margin: 0;
		font-size: 0.8rem;
		opacity: 0.75;
	}

	.btn--disabled {
		opacity: 0.55;
		pointer-events: none;
		justify-self: start;
	}
</style>
