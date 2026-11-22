<script lang="ts">
	import { asset } from '$app/paths';
	import PlaceholderMedia from '../PlaceholderMedia.svelte';
	import type { Snippet } from 'svelte';

	let {
		kind = 'bg',
		label = '[Placeholder: media]',
		tone = 'charcoal',
		overlay = 'dark',
		/** Soft cream ramps so media moments blend into adjacent chapters */
		blend = true,
		/** Site-root path under `static/` (e.g. `/media/hero/hero-loop.mp4`) */
		src = '',
		/** Optional WebM sibling for `<source type="video/webm">` */
		srcWebm = '',
		/** Poster still under `static/` */
		poster = '',
		children
	}: {
		kind?: 'video' | 'bg' | 'image';
		label?: string;
		tone?: 'stone' | 'olive' | 'oxblood' | 'charcoal';
		overlay?: 'dark' | 'cream' | 'none';
		blend?: boolean;
		src?: string;
		srcWebm?: string;
		poster?: string;
		children?: Snippet;
	} = $props();

	/** Site-root paths under `static/` → `$app/paths` asset URL. */
	function staticUrl(path: string): string {
		if (!path) return '';
		const cleaned = path.startsWith('/') ? path.slice(1) : path;
		return asset(cleaned as Parameters<typeof asset>[0]);
	}

	const mediaSrc = $derived(staticUrl(src));
	const videoWebm = $derived(staticUrl(srcWebm));
	const posterSrc = $derived(staticUrl(poster));
	const hasVideo = $derived(kind === 'video' && Boolean(mediaSrc || videoWebm));
	const hasImage = $derived((kind === 'image' || kind === 'bg') && Boolean(mediaSrc));
</script>

<div
	class={['bleed', { 'bleed--blend': blend }]}
	data-overlay={overlay}
	aria-hidden={children ? undefined : true}
>
	<div class="bleed__media">
		{#if hasVideo}
			<video
				class="bleed__video"
				poster={posterSrc || undefined}
				muted
				loop
				playsinline
				autoplay
				disablepictureinpicture
				disableremoteplayback
				preload="metadata"
				aria-hidden="true"
				tabindex="-1"
			>
				{#if videoWebm}
					<source src={videoWebm} type="video/webm" />
				{/if}
				{#if mediaSrc}
					<source src={mediaSrc} type="video/mp4" />
				{/if}
			</video>
		{:else if kind === 'video'}
			<!-- Layout shell until a real src lands in layout.json -->
			<div class="bleed__video-shell" role="img" aria-label={label}>
				<PlaceholderMedia kind="video" {label} fill {tone} />
				<div class="bleed__video-hint" aria-hidden="true">
					<span>Full-bleed loop</span>
					<span>muted · silent · no controls</span>
				</div>
			</div>
		{:else if hasImage}
			<img class="bleed__image" src={mediaSrc} alt="" aria-hidden="true" />
		{:else}
			<PlaceholderMedia kind={kind === 'image' ? 'image' : 'bg'} {label} fill {tone} />
		{/if}
	</div>

	{#if overlay !== 'none'}
		<div class="bleed__overlay" aria-hidden="true"></div>
	{/if}

	{#if blend}
		<div class="bleed__edge bleed__edge--top" aria-hidden="true"></div>
		<div class="bleed__edge bleed__edge--bottom" aria-hidden="true"></div>
	{/if}

	{#if children}
		<div class="bleed__foreground">
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.bleed {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--color-charcoal);
	}

	.bleed__media {
		position: absolute;
		inset: 0;
	}

	.bleed__media :global(.placeholder) {
		height: 100%;
		aspect-ratio: auto;
		min-height: 100%;
		border: none;
		border-radius: 0;
		padding: 0;
	}

	.bleed__video,
	.bleed__image {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		pointer-events: none;
	}

	.bleed__video-shell {
		position: relative;
		height: 100%;
		width: 100%;
	}

	.bleed__video-shell :global(.placeholder) {
		height: 100%;
	}

	.bleed__video-hint {
		position: absolute;
		inset: auto 0 12% 0;
		display: grid;
		justify-items: center;
		gap: 0.25rem;
		color: rgba(255, 255, 255, 0.72);
		font-size: 0.78rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		pointer-events: none;
		z-index: 1;
	}

	.bleed__overlay {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 1;
	}

	.bleed[data-overlay='dark'] .bleed__overlay {
		background: linear-gradient(
			180deg,
			rgba(48, 62, 72, 0.22) 0%,
			rgba(48, 62, 72, 0.48) 42%,
			rgba(48, 62, 72, 0.7) 100%
		);
	}

	.bleed[data-overlay='cream'] .bleed__overlay {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--color-cream) 35%, transparent),
			color-mix(in srgb, var(--color-cream) 78%, transparent)
		);
	}

	.bleed__edge {
		position: absolute;
		left: 0;
		right: 0;
		height: min(28vh, 12rem);
		pointer-events: none;
		z-index: 2;
	}

	.bleed__edge--top {
		top: 0;
		background: linear-gradient(180deg, var(--color-cream) 0%, transparent 100%);
	}

	.bleed__edge--bottom {
		bottom: 0;
		background: linear-gradient(0deg, var(--color-cream) 0%, transparent 100%);
	}

	.bleed__foreground {
		position: relative;
		z-index: 3;
		height: 100%;
		display: grid;
		align-content: center;
		padding: clamp(1.5rem, 4vw, 3rem) var(--section-pad-x);
	}
</style>
