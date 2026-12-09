<script lang="ts">
	import { Pause, Play, Share2, Square } from '@lucide/svelte';
	import { assetUrl } from '#lib/paths.ts';

	let {
		src,
		poster,
		caption,
		title = 'Story video',
		autoplay = false,
		class: className = ''
	}: {
		src: string;
		poster?: string;
		caption?: string;
		title?: string;
		autoplay?: boolean;
		class?: string;
	} = $props();

	const resolvedSrc = $derived(assetUrl(src));
	const resolvedPoster = $derived(poster ? assetUrl(poster) : undefined);
	const logoSrc = assetUrl('/media/figma/nav/logo-storycorps.svg');

	let videoEl = $state<HTMLVideoElement | null>(null);
	let playing = $state(false);
	let current = $state(0);
	let duration = $state(0);
	let scrubbing = $state(false);
	let seekProgress = $state(0);

	const progress = $derived(duration > 0 ? (current / duration) * 100 : 0);
	const rangeValue = $derived(scrubbing ? seekProgress : progress);
	const timeLabel = $derived(`${formatTime(current)} / ${formatTime(duration)}`);

	function formatTime(seconds: number): string {
		if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
		const m = Math.floor(seconds / 60);
		const s = Math.floor(seconds % 60);
		return `${m}:${s.toString().padStart(2, '0')}`;
	}

	function syncFromVideo() {
		const v = videoEl;
		if (!v) return;
		current = v.currentTime;
		duration = v.duration || 0;
		playing = !v.paused && !v.ended;
	}

	function togglePlay() {
		const v = videoEl;
		if (!v) return;
		if (v.paused || v.ended) {
			void v.play();
		} else {
			v.pause();
		}
	}

	function stop() {
		const v = videoEl;
		if (!v) return;
		v.pause();
		v.currentTime = 0;
		syncFromVideo();
	}

	function onScrubInput(value: number) {
		const v = videoEl;
		if (!v || !Number.isFinite(duration)) return;
		seekProgress = value;
		const t = (value / 100) * duration;
		current = t;
		v.currentTime = t;
	}

	function onScrubCommit(value: number) {
		onScrubInput(value);
		scrubbing = false;
		syncFromVideo();
	}

	async function share() {
		const url = typeof window !== 'undefined' ? window.location.href : '';
		const shareData = { title, url };
		if (typeof navigator !== 'undefined' && navigator.share) {
			try {
				await navigator.share(shareData);
				return;
			} catch {
				/* user cancelled */
			}
		}
		if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
			try {
				await navigator.clipboard.writeText(url);
			} catch {
				/* ignore */
			}
		}
	}

	function onPlayerKeydown(event: KeyboardEvent) {
		if (event.key === ' ' || event.key === 'Spacebar') {
			event.preventDefault();
			togglePlay();
		}
	}

	$effect(() => {
		const v = videoEl;
		if (!v) return;
		syncFromVideo();
		if (autoplay) {
			void v.play().catch(() => {
				playing = false;
			});
		}
	});
</script>

<!-- svelte-ignore a11y_media_has_caption -->
<div class={['player', className]} role="group" aria-label={title}>
	<video
		bind:this={videoEl}
		class="player__video"
		src={resolvedSrc}
		poster={resolvedPoster}
		playsinline
		preload="metadata"
		tabindex="0"
		aria-label={title}
		onclick={togglePlay}
		onkeydown={onPlayerKeydown}
		ontimeupdate={syncFromVideo}
		onloadedmetadata={syncFromVideo}
		onplay={() => (playing = true)}
		onpause={() => (playing = false)}
		onended={() => {
			playing = false;
			syncFromVideo();
		}}
	></video>

	<div class="player__chrome">
		<header class="player__top">
			<a class="player__logo" href="https://storycorps.org/" target="_blank" rel="noreferrer">
				<img src={logoSrc} width="120" height="28" alt="StoryCorps" />
			</a>
			<nav class="player__links" aria-label="StoryCorps links">
				<a href="https://storycorps.org/subscribe/" target="_blank" rel="noreferrer">Subscribe</a>
				<span class="player__links-sep" aria-hidden="true">·</span>
				<a href="https://storycorps.org/donate/" target="_blank" rel="noreferrer">Support</a>
			</nav>
		</header>

		{#if caption}
			<p class="player__caption">{caption}</p>
		{/if}

		<div class="player__controls">
			<div class="player__transport">
				<button type="button" class="player__btn" aria-label={playing ? 'Pause' : 'Play'} onclick={togglePlay}>
					{#if playing}
						<Pause size={22} strokeWidth={2} aria-hidden="true" />
					{:else}
						<Play size={22} strokeWidth={2} aria-hidden="true" />
					{/if}
				</button>
				<button type="button" class="player__btn" aria-label="Stop" onclick={stop}>
					<Square size={18} strokeWidth={2} aria-hidden="true" />
				</button>
				<span class="player__time">{timeLabel}</span>
			</div>

			<label class="player__scrub">
				<span class="visually-hidden">Seek</span>
				<input
					type="range"
					class="player__range"
					min="0"
					max="100"
					step="0.1"
					value={rangeValue}
					style:--progress="{rangeValue}%"
					oninput={(e) => onScrubInput(Number(e.currentTarget.value))}
					onchange={(e) => onScrubCommit(Number(e.currentTarget.value))}
					onpointerdown={() => (scrubbing = true)}
					onkeydown={(e) => e.stopPropagation()}
				/>
			</label>

			<button type="button" class="player__btn player__btn--share" aria-label="Share" onclick={share}>
				<Share2 size={20} strokeWidth={2} aria-hidden="true" />
			</button>
		</div>
	</div>
</div>

<style>
	.player {
		/* Size from the viewport — parent % width collapses to 0 in shrink-wrapped modals. */
		--player-max-h: 85svh;
		position: relative;
		display: block;
		width: 100%;
		max-width: calc(var(--player-max-h) * 9 / 16);
		height: auto;
		max-height: var(--player-max-h);
		aspect-ratio: 9 / 16;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: #000;
		box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45);
		font-family: var(--font-sans);
		color: var(--color-white);
	}

	.player__video {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		background: #000;
		cursor: pointer;
	}

	.player__video:focus-visible {
		outline: 2px solid var(--color-cream);
		outline-offset: -2px;
	}

	.player__chrome {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		pointer-events: none;
		background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0.55) 0%,
			transparent 22%,
			transparent 62%,
			rgba(0, 0, 0, 0.35) 78%,
			rgba(0, 0, 0, 0.72) 100%
		);
	}

	.player__top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-4) 0;
		pointer-events: auto;
	}

	.player__logo {
		display: block;
		line-height: 0;
		opacity: 0.95;
	}

	.player__logo img {
		display: block;
		width: clamp(5.5rem, 28vw, 7.5rem);
		height: auto;
	}

	.player__links {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: var(--fs-xs);
		font-weight: var(--fw-semibold);
		letter-spacing: 0.02em;
		text-transform: uppercase;
		opacity: 0.82;
	}

	.player__links a {
		color: inherit;
		text-decoration: none;
	}

	.player__links a:hover {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.player__links-sep {
		opacity: 0.5;
	}

	.player__caption {
		margin: 0 var(--space-5);
		padding: var(--space-3) var(--space-4);
		font-size: clamp(0.8125rem, 2.5vw, 0.9375rem);
		line-height: var(--lh-snug);
		text-align: center;
		text-shadow: 0 1px 8px rgba(0, 0, 0, 0.65);
		pointer-events: none;
	}

	.player__controls {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin-top: auto;
		padding: var(--space-3) var(--space-4) var(--space-4);
		background: rgba(0, 0, 0, 0.55);
		backdrop-filter: blur(6px);
		pointer-events: auto;
	}

	.player__transport {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		flex-shrink: 0;
	}

	.player__time {
		font-size: var(--fs-xs);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		opacity: 0.92;
	}

	.player__btn {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--color-white);
		cursor: pointer;
		transition: background 0.15s ease;
	}

	.player__btn:hover {
		background: rgba(255, 255, 255, 0.12);
	}

	.player__btn:focus-visible {
		outline: 2px solid var(--color-cream);
		outline-offset: 2px;
	}

	.player__scrub {
		flex: 1;
		min-width: 0;
	}

	.player__range {
		--track-h: 4px;
		--thumb: 14px;
		display: block;
		width: 100%;
		height: var(--thumb);
		margin: 0;
		appearance: none;
		background: transparent;
		cursor: pointer;
	}

	.player__range::-webkit-slider-runnable-track {
		height: var(--track-h);
		border-radius: var(--radius-pill);
		background: linear-gradient(
			to right,
			var(--color-oxblood) 0%,
			var(--color-oxblood) var(--progress),
			rgba(255, 255, 255, 0.28) var(--progress),
			rgba(255, 255, 255, 0.28) 100%
		);
	}

	.player__range::-webkit-slider-thumb {
		appearance: none;
		width: var(--thumb);
		height: var(--thumb);
		margin-top: calc((var(--track-h) - var(--thumb)) / 2);
		border: 2px solid var(--color-white);
		border-radius: 50%;
		background: var(--color-oxblood);
		box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
	}

	.player__range::-moz-range-track {
		height: var(--track-h);
		border-radius: var(--radius-pill);
		background: rgba(255, 255, 255, 0.28);
	}

	.player__range::-moz-range-progress {
		height: var(--track-h);
		border-radius: var(--radius-pill);
		background: var(--color-oxblood);
	}

	.player__range::-moz-range-thumb {
		width: var(--thumb);
		height: var(--thumb);
		border: 2px solid var(--color-white);
		border-radius: 50%;
		background: var(--color-oxblood);
	}

	.player__btn--share {
		flex-shrink: 0;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.player__btn {
			transition: none;
		}
	}
</style>