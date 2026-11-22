<script lang="ts">
	import Nav from '#lib/components/Nav.svelte';
	import PlaceholderMedia from '#lib/components/PlaceholderMedia.svelte';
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
		<p class="eyebrow"><a href={appPath('/')}>← Back to report</a></p>
		<h1>Videos & materials</h1>
		<p class="placeholder-copy">
			[Placeholder: video page intro — selection, titles, and descriptions not supplied in the
			storyline yet. Grid below uses fixture stubs only.]
		</p>
	</header>

	<ul class="grid">
		{#each videos as video (video.id ?? video.title)}
			<li class="card">
				<PlaceholderMedia
					kind="video"
					label={video.poster || video.title || '[Placeholder: video poster]'}
					aspect="16 / 9"
					tone="charcoal"
				/>
				<div class="card__body">
					<h2>{video.title ?? '[Placeholder: video title]'}</h2>
					<p class="meta">
						{video.cluster ?? '[Placeholder: cluster]'}
						{#if video.variant}
							· {video.variant}
						{/if}
					</p>
					<p class="placeholder-copy">{video.description ?? '[Placeholder: description]'}</p>
					{#if video.src && /^https?:\/\//.test(video.src)}
						<a class="btn" href={video.src}>Watch</a>
					{:else}
						<span class="btn btn--disabled" aria-disabled="true">[Placeholder: video link]</span>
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
		margin-bottom: 2rem;
		max-width: 40rem;
	}

	.eyebrow {
		margin: 0 0 0.75rem;
		font-size: 0.9rem;
	}

	.eyebrow a {
		color: var(--color-charcoal);
		text-decoration: none;
	}

	.eyebrow a:hover {
		color: var(--color-oxblood);
	}

	h1 {
		margin: 0 0 0.75rem;
		font-size: clamp(1.8rem, 4vw, 2.6rem);
	}

	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 1.25rem;
	}

	.card {
		display: grid;
		background: color-mix(in srgb, var(--color-white) 70%, var(--color-pale-stone));
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 12%, transparent);
	}

	.card__body {
		padding: 1rem 1rem 1.15rem;
		display: grid;
		gap: 0.45rem;
		align-content: start;
	}

	.card__body h2 {
		margin: 0;
		font-size: 1.1rem;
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
