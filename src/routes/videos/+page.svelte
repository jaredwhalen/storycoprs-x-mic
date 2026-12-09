<script lang="ts">
	import Decor from '#lib/components/shared/Decor.svelte';
	import Footer from '#lib/components/shared/Footer.svelte';
	import Nav from '#lib/components/shared/Nav.svelte';
	import { assetUrl, appPath } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const siteTitle = $derived(data.copy.site_title ?? 'StoryCorps Companion');
	const videos = $derived(data.videos ?? []);
</script>

<svelte:head>
	<title>Videos &amp; materials — {siteTitle}</title>
</svelte:head>

<Nav nav={data.copy.nav} />

<main class="page">
	<div class="page__decor" aria-hidden="true">
		<Decor name="spiral-oxblood-tr" top="0" right="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
		<Decor name="wave-olive-bl" bottom="0" left="0" width="clamp(9rem, 20vw, 18rem)" hideOnMobile />
	</div>

	<div class="page__inner">
		<p><a class="back" href={appPath('/')}>← Back to the report</a></p>
		<h1>Videos &amp; materials</h1>

		{#if videos.length > 0}
			<ul class="grid">
				{#each videos as video, i (video.id ?? i)}
					<li class="video">
						{#if video.src}
							<!-- svelte-ignore a11y_media_has_caption -->
							<video
								class="video__frame"
								controls
								preload="metadata"
								src={assetUrl(video.src)}
								poster={video.poster ? assetUrl(video.poster) : undefined}
							></video>
						{:else}
							<div class="video__frame video__frame--empty">
								<span class="video__play" aria-hidden="true">
									<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
										<path
											d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"
										/>
									</svg>
								</span>
							</div>
						{/if}
						<div class="video__meta">
							<h2>{video.title ?? `Video ${i + 1}`}</h2>
							{#if video.description}
								<p>{video.description}</p>
							{/if}
							{#if !video.src}
								<p class="video__soon">Coming soon</p>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<p>No videos yet.</p>
		{/if}
	</div>
</main>

<Footer />

<style>
	.page {
		position: relative;
		overflow: clip;
		min-height: calc(100svh - var(--nav-height));
		padding: var(--space-8) var(--gutter) var(--space-9);
		background: var(--color-cream);
	}

	.page__decor {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.page__inner {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		width: min(100%, var(--wide));
		margin-inline: auto;
	}

	.back {
		display: inline-block;
		font-size: var(--fs-sm);
		font-weight: var(--fw-semibold);
		text-decoration: none;
		border-bottom: 2px solid var(--color-oxblood);
	}

	.back:hover {
		color: var(--color-oxblood);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: var(--space-6);
	}

	.video {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
	}

	.video__frame {
		width: 100%;
		aspect-ratio: 16 / 9;
		background: var(--color-charcoal);
		object-fit: cover;
	}

	.video__frame--empty {
		display: grid;
		place-items: center;
		color: var(--color-cream);
	}

	.video__play {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		padding-left: 0.2rem;
		border-radius: 50%;
		background: var(--color-oxblood);
		color: var(--color-white);
	}

	.video__meta {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-5);
	}

	.video__meta h2 {
		font-size: 1.125rem;
	}

	.video__soon {
		font-size: var(--fs-sm);
		color: var(--color-ink-muted);
	}
</style>
