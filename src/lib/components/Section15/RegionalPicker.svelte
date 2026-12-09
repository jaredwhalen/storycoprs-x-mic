<script lang="ts">
	import ClickIcon from '#lib/components/shared/ClickIcon.svelte';
	import VideoModal from '#lib/components/shared/VideoModal.svelte';
	import type { Market } from '#lib/content/types.ts';
	import { realText } from '#lib/content/text.ts';
	import { assetUrl, videoSharePath } from '#lib/paths.ts';

	/** Market id → curated `/videos` catalog id for share deep links. */
	const MARKET_VIDEO_IDS: Record<string, string> = {
		la: 'friendship-house',
		fl: 'griffin',
		ar: 'walls'
	};

	let {
		markets = [],
		/** Stagger each card using ancestor `--p` + `--reveal-cards-at` (Section 8 pattern). */
		stagger = false
	}: {
		markets?: Market[];
		stagger?: boolean;
	} = $props();

	let selectedId = $state<string | undefined>(undefined);
	let videoOpen = $state(false);
	let activeVideo = $state<{
		src: string;
		title: string;
		caption?: string;
		shareUrl?: string;
	} | null>(null);

	function silhouetteSrc(market: Market): string | undefined {
		const value = realText(market.silhouette);
		return value && /^(\/|https?:)/.test(value) ? assetUrl(value) : undefined;
	}

	function onMarketClick(market: Market) {
		selectedId = market.id;
		const src = realText(market.video_src);
		if (!src || !/^(\/|https?:)/.test(src)) return;
		const caption = realText(market.video_caption);
		const catalogId = market.id ? MARKET_VIDEO_IDS[market.id] : undefined;
		activeVideo = {
			src,
			title: market.label ?? 'Regional story',
			caption: caption || undefined,
			shareUrl: catalogId ? videoSharePath(catalogId) : undefined
		};
		videoOpen = true;
	}
</script>

{#if markets.length > 0}
	<div class="picker">
		<p class={['picker__prompt', stagger && 'picker__prompt--reveal']}>
			<ClickIcon class="picker__icon" size={22} />
			<span>Select a market to learn more.</span>
		</p>

		<ul
			class={['cards', stagger && 'cards--stagger']}
			aria-label="Regional markets"
		>
			{#each markets as market, i (market.id ?? i)}
				{@const selected = selectedId === market.id}
				{@const src = silhouetteSrc(market)}
				<li class="item" style:--card-i={i}>
					<button
						type="button"
						class={['card', selected && 'card--selected']}
						aria-label={market.label}
						aria-pressed={selected}
						onclick={() => onMarketClick(market)}
					>
						{#if src}
							<img class="card__media" {src} alt="" />
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	</div>

	{#if activeVideo}
		<VideoModal
			bind:open={videoOpen}
			src={activeVideo.src}
			title={activeVideo.title}
			caption={activeVideo.caption}
			shareUrl={activeVideo.shareUrl}
		/>
	{/if}
{/if}

<style>
	.picker {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		width: 100%;
	}

	.picker__prompt {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		margin: 0;
		color: var(--color-ink-muted);
		font-size: 1rem;
		line-height: 1.4;
		text-align: center;
	}

	.picker__prompt--reveal {
		--in-prompt: clamp(0, (var(--p) - var(--reveal-prompt-at)) / var(--reveal-span), 1);
		opacity: var(--in-prompt);
		transform: translate3d(0, calc((1 - var(--in-prompt)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	.picker__prompt :global(.picker__icon) {
		flex-shrink: 0;
		color: var(--color-ink-muted);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-5);
		width: min(100%, 58rem);
		margin: 0 auto;
		padding: 0;
		list-style: none;
	}

	.item {
		min-width: 0;
	}

	.cards--stagger .item {
		--card-from: calc(var(--reveal-cards-at) + var(--card-i) * var(--reveal-card-step));
		--reveal-o: clamp(0, (var(--p) - var(--card-from)) / var(--reveal-span), 1);
		opacity: var(--reveal-o);
		transform: translate3d(0, calc((1 - var(--reveal-o)) * 1.35rem), 0);
		will-change: opacity, transform;
	}

	.card {
		display: block;
		width: 100%;
		margin: 0;
		padding: var(--space-4);
		border: 0;
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		cursor: pointer;
		transform: translateY(0);
		transition:
			box-shadow 0.2s ease,
			transform 0.2s ease;
	}

	.card:hover {
		transform: translateY(-2px);
		box-shadow: var(--shadow-card-active);
	}

	.card--selected {
		box-shadow: var(--shadow-card-active);
		transform: translateY(-2px);
	}

	.card:focus-visible {
		outline: 2px solid var(--color-olive);
		outline-offset: 4px;
	}

	.card__media {
		display: block;
		width: 100%;
		height: auto;
	}

	@media (max-width: 720px) {
		.picker {
			align-items: stretch;
		}

		.cards {
			--carousel-peek: 1.75rem;

			display: flex;
			flex-direction: row;
			flex-wrap: nowrap;
			align-items: stretch;
			gap: var(--space-3);
			width: calc(100% + 2 * var(--gutter));
			max-width: none;
			margin-inline: calc(-1 * var(--gutter));
			padding-inline: var(--gutter);
			overflow-x: auto;
			overflow-y: hidden;
			-webkit-overflow-scrolling: touch;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: var(--gutter);
			overscroll-behavior-x: contain;
			touch-action: pan-x pinch-zoom;
			scrollbar-width: none;
		}

		.cards::-webkit-scrollbar {
			display: none;
		}

		.item {
			flex: 0 0 calc(100% - var(--gutter) - var(--carousel-peek));
			width: auto;
			max-width: none;
			scroll-snap-align: center;
			scroll-snap-stop: always;
		}

		.card:hover,
		.card--selected {
			transform: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.picker__prompt--reveal,
		.cards--stagger .item {
			opacity: 1;
			transform: none;
			will-change: auto;
		}

		.card {
			transition: none;
		}
	}
</style>
