<script lang="ts">
	import VideoModal from '#lib/components/shared/VideoModal.svelte';
	import type { Card } from '#lib/content/types.ts';
	import { realText } from '#lib/content/text.ts';
	import {
		EXPERIMENT_FRAMES,
		type ExperimentFrame
	} from '#lib/experimentFrames.ts';
	import { assetUrl } from '#lib/paths.ts';

	let {
		cards = [],
		stagger = false
	}: {
		cards?: Card[];
		stagger?: boolean;
	} = $props();

	let videoOpen = $state(false);
	let activeVideo = $state<{
		src: string;
		title: string;
		caption?: string;
	} | null>(null);

	const FALLBACK_FRAMES = Object.values(EXPERIMENT_FRAMES);

	function frameFor(card: Card, i: number): ExperimentFrame {
		if (card.id && card.id in EXPERIMENT_FRAMES) {
			return EXPERIMENT_FRAMES[card.id as keyof typeof EXPERIMENT_FRAMES];
		}
		return FALLBACK_FRAMES[i % FALLBACK_FRAMES.length];
	}

	function stillFor(card: Card): string | undefined {
		const media = realText(card.media);
		return media && /^(\/|https?:)/.test(media) ? assetUrl(media) : undefined;
	}

	function isControl(card: Card): boolean {
		return card.id === 'control';
	}

	function onCardClick(card: Card) {
		const src = realText(card.video_src);
		if (!src || !/^(\/|https?:)/.test(src)) return;
		const caption = realText(card.video_caption);
		activeVideo = {
			src,
			title: card.label ?? 'Story video',
			caption: caption || undefined
		};
		videoOpen = true;
	}
</script>

<ul class={['cards', stagger && 'cards--stagger']}>
	{#each cards as card, i (card.id ?? i)}
		{@const still = stillFor(card)}
		{@const frame = frameFor(card, i)}
		{@const clipId = `experiment-clip-${card.id ?? i}`}
		{@const playable = !isControl(card)}
		<li class="item" style:--card-i={i}>
			{#if playable}
				<button
					type="button"
					class="card"
					aria-label={`Play ${card.label ?? 'story'} video`}
					onclick={() => onCardClick(card)}
				>
					{@render face(card, still, frame, clipId, true)}
				</button>
			{:else}
				<div class="card card--static">
					{@render face(card, still, frame, clipId, false)}
				</div>
			{/if}
		</li>
	{/each}
</ul>

{#if activeVideo}
	<VideoModal
		bind:open={videoOpen}
		src={activeVideo.src}
		title={activeVideo.title}
		caption={activeVideo.caption}
	/>
{/if}

{#snippet face(
	card: Card,
	still: string | undefined,
	frame: ExperimentFrame,
	clipId: string,
	showPlay: boolean
)}
	<span class="card__frame" data-experiment-card={card.id}>
		<svg
			class="card__svg"
			viewBox={frame.viewBox}
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
		>
			<defs>
				<clipPath id={clipId}>
					<path d={frame.d} />
				</clipPath>
			</defs>
			{#if still}
				<image
					href={still}
					width={frame.width}
					height={frame.height}
					preserveAspectRatio="xMidYMid slice"
					clip-path={`url(#${clipId})`}
				/>
			{:else}
				<path d={frame.d} fill="var(--color-charcoal)" opacity="0.18" />
			{/if}
			<path
				d={frame.d}
				fill="none"
				stroke={frame.stroke}
				stroke-width={frame.strokeWidth}
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>

		{#if showPlay}
			<span class="card__play" aria-hidden="true" style:opacity="var(--experiment-play-o, 1)">
				<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
					<path
						d="M32 9.99962C45 8.99962 55 18.9996 54 31.9996C53 44.9996 44 54.9996 32 53.9996C19 52.9996 9.00001 43.9996 10 31.9996C11 18.9996 20 10.9996 32 9.99962Z"
						fill="#F5F0E8"
						stroke="#303E48"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
					<path
						d="M27 23.0002C27 28.0002 26 36.0002 27 41.0002C27 42.0002 28 42.0002 29 41.0002C34 38.0002 39 35.0002 42 33.0002C43 32.0002 43 31.0002 42 30.0002C38 28.0002 33 25.0002 29 22.0002C28 21.0002 27 22.0002 27 23.0002Z"
						stroke="#303E48"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</span>
		{/if}
	</span>
	<span class="card__label">{card.label}</span>
{/snippet}

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-5);
		width: 100%;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.item {
		min-width: 0;
		/* Sources hard-cut / vanish instantly when the bridge takes over (no fade). */
		opacity: var(--experiment-card-o, 1);
		transition: none;
	}

	.cards--stagger .item {
		--card-from: calc(var(--reveal-cards-at) + var(--card-i) * var(--reveal-card-step));
		--reveal-o: clamp(0, (var(--p) - var(--card-from)) / var(--reveal-span), 1);
		opacity: calc(var(--reveal-o) * var(--experiment-card-o, 1));
		transform: translate3d(0, calc((1 - var(--reveal-o)) * 1.35rem), 0);
		will-change: opacity, transform;
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		width: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: center;
		cursor: default;
		transform: translateY(0);
	}

	button.card {
		cursor: pointer;
		transition: transform 0.2s ease;
	}

	button.card:hover {
		transform: translateY(-2px);
	}

	button.card:hover .card__play svg {
		filter: drop-shadow(0 4px 12px rgb(48 62 72 / 0.28));
		transform: scale(1.06);
	}

	button.card:focus-visible {
		outline: 2px solid var(--color-charcoal);
		outline-offset: 4px;
	}

	.card__frame {
		position: relative;
		display: block;
		width: 100%;
		max-width: 14.5rem;
		margin-inline: auto;
	}

	.card__svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.card__play {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		pointer-events: none;
	}

	.card__play svg {
		width: clamp(2.75rem, 8vw, 4rem);
		height: auto;
		filter: drop-shadow(0 2px 8px rgb(48 62 72 / 0.18));
		transform: scale(1);
		transition:
			transform 0.2s ease,
			filter 0.2s ease;
	}

	.card__label {
		font-size: 1.0625rem;
		font-weight: var(--fw-bold);
		line-height: 1.2;
		color: var(--color-charcoal);
	}

	@media (max-width: 960px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 420px) {
		.cards {
			gap: var(--space-4);
		}

		.card__frame {
			max-width: 11.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cards--stagger .item {
			opacity: var(--experiment-card-o, 1);
			transform: none;
			will-change: auto;
		}

		button.card,
		.card__play svg {
			transition: none;
		}

		button.card:hover {
			transform: none;
		}

		button.card:hover .card__play svg {
			transform: none;
		}
	}
</style>
