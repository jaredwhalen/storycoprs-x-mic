<script lang="ts">
	import type { Bar } from '#lib/content/types.ts';
	import RichText from '#lib/components/shared/RichText.svelte';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import {
		EXPERIMENT_AVATAR_OBJECT_FIT,
		EXPERIMENT_RING_COLORS,
		EXPERIMENT_STILLS,
		experimentAvatarObjectPosition,
		experimentIdFromBar,
		type ExperimentCardId
	} from '#lib/experimentMedia.ts';
	import { bindForwardReplay } from '#lib/forwardReplay.ts';
	import { assetUrl } from '#lib/paths.ts';
	import { untrack } from 'svelte';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	import { MediaQuery } from 'svelte/reactivity';

	const FLIP_MS = 700;

	let {
		title,
		label = '',
		bars = [],
		unit = '%',
		/** Circular stills that morph in from Section 8 video cards. */
		avatars = false,
		/** Wrap the title in typographic quotes (survey statement charts). */
		quotedTitle = false,
		/**
		 * Cream-slide chart: no white card, taller bars, left-square / right-radius.
		 */
		flat = false,
		/**
		 * Fixed scale ceiling (e.g. max across survey beats). When omitted, scales
		 * to the largest bar in the current `bars` set.
		 */
		scaleMax: scaleMaxProp,
		/**
		 * Replay the grow-in when scrolling down into view again (after scrolling
		 * back up past). Used by Section 16; other charts keep a one-shot reveal.
		 */
		replayForward = false
	}: {
		title?: string;
		/** Caption under the bars (empty = no legend). */
		label?: string;
		bars?: Bar[];
		/** Fallback unit when a bar does not define one. */
		unit?: string;
		avatars?: boolean;
		quotedTitle?: boolean;
		flat?: boolean;
		scaleMax?: number;
		replayForward?: boolean;
	} = $props();

	/** Bold any quoted phrase in the chart label. */
	const labelMarks = $derived.by((): MarkSpec[] => {
		if (!label) return [];
		const found = label.match(/[“"][^”"]+[”"]/g) ?? [];
		return found.map((phrase) => ({ phrase, tone: 'bold' as const }));
	});

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	let visible = $state(false);
	/** After the first grow-in, later value changes skip the stagger delay. */
	let introDone = $state(false);
	/** Live numeric values (tweened when targets change after first reveal). */
	let shown = $state<Record<string, number>>({});

	/** Grow bars once the chart scrolls into view (default), or forward-only replay. */
	const revealOnce = (node: HTMLElement) => {
		if (typeof IntersectionObserver === 'undefined') {
			visible = true;
			return;
		}
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					visible = true;
					observer.disconnect();
				}
			},
			{ threshold: 0.28 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	};

	const revealForward = bindForwardReplay({
		play: () => {
			introDone = false;
			visible = false;
			requestAnimationFrame(() => {
				visible = true;
			});
		},
		reset: () => {
			visible = false;
			introDone = false;
		},
		settle: () => {
			visible = true;
			introDone = true;
		}
	});


	function rowKey(bar: Bar): string {
		return experimentIdFromBar(bar.id) ?? bar.id ?? bar.label ?? '';
	}

	/** Highest value first so the chart reads as a ranking. */
	const sorted = $derived(
		[...bars].sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0))
	);

	const targets = $derived(
		Object.fromEntries(sorted.map((b) => [rowKey(b), Number(b.value) || 0]))
	);

	const values = $derived(Object.values(targets));
	/** Prefer a shared ceiling; otherwise the largest bar in this view. */
	const scaleMax = $derived.by(() => {
		if (scaleMaxProp != null && scaleMaxProp > 0) return scaleMaxProp;
		const live = Object.values(shown);
		const pool = live.length > 0 ? live : values;
		return Math.max(0, ...pool) || 1;
	});

	function width(value: number): number {
		return Math.min(100, (value / scaleMax) * 100);
	}

	function decimalsFor(target: number): number {
		const raw = String(target);
		if (!raw.includes('.')) return 0;
		return raw.split('.')[1]?.length ?? 0;
	}

	function formatValue(value: number, target: number): string {
		const places = decimalsFor(target);
		return places > 0 ? value.toFixed(places) : String(Math.round(value));
	}

	function highlighted(bar: Bar): boolean {
		return bar.highlight === true || bar.highlight === 'true';
	}

	function toneClass(bar: Bar): string {
		const tone = bar.tone ?? 'olive';
		if (tone === 'control') return 'control';
		if (tone === 'oxblood') return 'oxblood';
		if (tone === 'charcoal') return 'charcoal';
		if (tone === 'sage') return 'sage';
		return 'olive';
	}

	function avatarId(bar: Bar): ExperimentCardId | undefined {
		return experimentIdFromBar(bar.id);
	}

	/** Prefer shared morph ring hexes so handoff matches bridge clones exactly. */
	function ringColor(bar: Bar): string {
		const id = avatarId(bar);
		if (id && avatars) return EXPERIMENT_RING_COLORS[id];
		switch (toneClass(bar)) {
			case 'oxblood':
				return 'var(--color-oxblood)';
			case 'charcoal':
				return 'var(--color-charcoal)';
			case 'control':
				return 'var(--color-control)';
			case 'sage':
				return 'var(--color-sage)';
			default:
				return 'var(--color-olive)';
		}
	}

	function stillFor(bar: Bar): string | undefined {
		const id = avatarId(bar);
		return id ? assetUrl(EXPERIMENT_STILLS[id]) : undefined;
	}

	/** Snap or tween `shown` toward the latest targets (count up from 0 on first reveal). */
	$effect(() => {
		const next = targets;
		const keys = Object.keys(next);
		if (keys.length === 0) return;

		const reduce = reducedMotion.current;
		const done = untrack(() => introDone);

		// Hold at zero until the chart enters view so the first reveal can count up.
		if (!visible) {
			if (!done) {
				shown = Object.fromEntries(keys.map((k) => [k, 0]));
			}
			return;
		}

		if (reduce) {
			shown = { ...next };
			return;
		}

		const from = untrack(() => ({ ...shown }));
		let raf = 0;
		const t0 = performance.now();
		const dur = FLIP_MS;
		const tick = (now: number) => {
			const t = Math.min(1, (now - t0) / dur);
			const eased = 1 - (1 - t) ** 3;
			const frame: Record<string, number> = {};
			for (const k of keys) {
				const start = from[k] ?? 0;
				frame[k] = start + (next[k] - start) * eased;
			}
			shown = frame;
			if (t < 1) raf = requestAnimationFrame(tick);
			else shown = { ...next };
		};
		raf = requestAnimationFrame(tick);

		return () => cancelAnimationFrame(raf);
	});

	$effect(() => {
		if (!visible || introDone) return;
		const timer = window.setTimeout(() => {
			introDone = true;
		}, 1100);
		return () => window.clearTimeout(timer);
	});
</script>

<figure
	class={['chart', avatars && 'chart--avatars', flat && 'chart--flat']}
	{@attach replayForward ? revealForward : revealOnce}
>
	{#if title || label}
		<div class="chart__header">
			{#if title}
				<div class="chart__title-slot">
					{#key title}
						<p class={flat ? 'stat-title' : 'chart__title'} in:fade={{ duration: 280 }}>
							{quotedTitle ? `“${title}”` : title}
						</p>
					{/key}
				</div>
			{/if}
			{#key label}
				{#if label}
					<p class="chart__label" in:fade={{ duration: 280 }}>
						<RichText text={label} marks={labelMarks} />
					</p>
				{/if}
			{/key}
		</div>
	{/if}
	<ul class="chart__rows">
		{#each sorted as bar, i (rowKey(bar) || i)}
			{@const id = avatarId(bar)}
			{@const still = stillFor(bar)}
			{@const key = rowKey(bar)}
			{@const target = Number(bar.value) || 0}
			{@const value = shown[key] ?? target}
			<li
				class={['row', highlighted(bar) && 'row--highlight', `row--${toneClass(bar)}`]}
				style:--ring={ringColor(bar)}
				animate:flip={{
					duration: reducedMotion.current ? 0 : FLIP_MS,
					easing: cubicOut
				}}
			>
				<span class="row__label">{bar.label}</span>

				{#if avatars}
					<span
						class="row__avatar"
						data-chart-avatar={id}
						style:opacity="var(--chart-avatar-o, 0)"
					>
						{#if still && id}
							<img
								src={still}
								alt=""
								decoding="async"
								style:object-fit={EXPERIMENT_AVATAR_OBJECT_FIT}
								style:object-position={experimentAvatarObjectPosition(id)}
							/>
						{/if}
					</span>
				{/if}

				<span class="row__track">
					<span
						class="row__meter"
						style:width="{visible ? width(target) : 0}%"
						style:transition-delay="{introDone ? 0 : i * 90}ms"
					>
						<span class={['row__bar', `row__bar--${toneClass(bar)}`]}></span>
						<span class="row__value">{formatValue(value, target)}{bar.unit ?? unit}</span>
					</span>
				</span>
			</li>
		{/each}
	</ul>
</figure>

<style>
	.chart {
		margin: 0;
		padding: var(--space-6);
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
	}

	/* Avatar charts keep the white card; flat charts sit open on the cream panel. */
	.chart--avatars {
		padding: var(--space-6);
	}

	.chart--flat {
		padding: 0;
		border-radius: 0;
		background: transparent;
		box-shadow: none;
	}

	.chart__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin-bottom: var(--space-5);
	}

	.chart--flat .chart__header {
		margin-bottom: var(--space-6);
	}

	.chart__title-slot {
		min-height: 1.6em;
	}

	.chart__title {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: var(--fw-semibold);
		font-style: italic;
		line-height: var(--lh-snug);
		text-align: left;
		text-wrap: pretty;
	}

	.chart--avatars .chart__title {
		font-size: clamp(1.2rem, 1.05rem + 0.45vw, 1.375rem);
		font-weight: var(--fw-bold);
		font-style: normal;
		color: var(--color-charcoal);
	}

	/* Flat titles use global `.stat-title` (same as Section 6). */

	.chart__label {
		margin: 0;
		font-size: var(--fs-sm);
		font-weight: var(--fw-regular);
		font-style: italic;
		line-height: var(--lh-snug);
		color: var(--color-ink-muted);
		text-align: left;
		text-wrap: pretty;
	}

	.chart--avatars .chart__label {
		font-size: 0.8125rem;
	}

	.chart__label :global(.mark--bold) {
		font-weight: var(--fw-semibold);
		font-style: italic;
		color: var(--color-charcoal);
	}

	.chart__rows {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.chart--avatars .chart__rows {
		gap: 1.15rem;
	}

	.chart--flat .chart__rows {
		gap: var(--space-5);
	}

	.row {
		display: grid;
		grid-template-columns: minmax(5.5rem, 8.5rem) minmax(0, 1fr);
		align-items: center;
		gap: var(--space-4);
		font-size: var(--fs-sm);
	}

	.chart--avatars .row {
		grid-template-columns: minmax(6.5rem, 8rem) 3.5rem minmax(0, 1fr);
		gap: 0.85rem;
	}

	.chart--flat .row {
		grid-template-columns: minmax(6.5rem, 9rem) minmax(0, 1fr);
		gap: var(--space-4);
	}

	.row__label {
		font-size: 1rem;
		font-weight: var(--fw-semibold);
		color: var(--color-charcoal);
		line-height: 1.2;
		text-align: right;
	}

	.chart--flat .row__label {
		font-size: clamp(1.25rem, 1.1rem + 0.4vw, 1.5rem);
	}

	.row__avatar {
		position: relative;
		display: block;
		width: 3.5rem;
		height: 3.5rem;
		border-radius: 50%;
		overflow: hidden;
		background: var(--color-cream);
		border: 3px solid var(--ring, var(--color-charcoal));
		box-sizing: border-box;
		flex-shrink: 0;
	}

	.row__avatar img {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		box-sizing: border-box;
		object-fit: cover;
		object-position: center 22%;
	}

	/* Meter width = bar scale; value rides the tip and stays inside the card. */
	.row__track {
		min-width: 0;
		height: 2.25rem;
	}

	.chart--avatars .row__track {
		height: 2.15rem;
	}

	.chart--flat .row__track {
		height: 3.75rem;
		border-left: 1px solid var(--color-charcoal);
		padding-left: 0;
	}

	.row__meter {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		max-width: 100%;
		min-width: 0;
		height: 100%;
		transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.row__bar {
		display: block;
		flex: 1;
		min-width: 0;
		height: 100%;
		border-radius: 0.35rem;
		background: var(--color-olive);
	}

	.chart--flat .row__bar {
		border-radius: 0 4px 4px 0;
	}

	.row__bar--control {
		background: var(--color-control);
	}

	.row__bar--oxblood {
		background: var(--color-oxblood);
	}

	.row__bar--charcoal {
		background: var(--color-charcoal);
	}

	.row__bar--sage {
		background: var(--color-sage);
	}

	.row__value {
		flex-shrink: 0;
		font-size: 1.125rem;
		font-weight: var(--fw-bold);
		color: var(--color-charcoal);
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.chart--avatars .row__value {
		font-size: 1.2rem;
	}

	.chart--flat .row__value {
		font-size: clamp(1.25rem, 1.1rem + 0.4vw, 1.5rem);
	}

	.row--highlight .row__label {
		font-weight: var(--fw-bold);
	}

	.row--highlight.row--oxblood .row__value {
		color: var(--color-oxblood);
		font-size: 1.35rem;
	}

	@media (max-width: 560px) {
		.chart:not(.chart--avatars):not(.chart--flat) {
			padding: var(--space-5) var(--space-4);
		}

		.row {
			grid-template-columns: minmax(4.5rem, 6.5rem) minmax(0, 1fr);
			gap: var(--space-2) var(--space-3);
		}

		.chart--avatars .row {
			grid-template-columns: minmax(4.25rem, 5.5rem) 3rem minmax(0, 1fr);
		}

		.chart--flat .row {
			grid-template-columns: minmax(5rem, 7rem) minmax(0, 1fr);
		}

		.row__avatar {
			width: 3rem;
			height: 3rem;
		}
	}

	@media (max-width: 720px) {
		.chart--avatars {
			padding: var(--space-3);
		}

		.chart--avatars .chart__header {
			margin-bottom: var(--space-3);
		}

		.chart--avatars .chart__title {
			font-size: clamp(0.95rem, 0.88rem + 0.35vw, 1.1rem);
			line-height: 1.3;
		}

		.chart--avatars .chart__rows {
			gap: 0.75rem;
		}

		.chart--avatars .row {
			grid-template-columns: minmax(3.75rem, 5rem) 2.75rem minmax(0, 1fr);
			gap: 0.5rem var(--space-2);
		}

		.chart--avatars .row__avatar {
			width: 2.75rem;
			height: 2.75rem;
			border-width: 2px;
		}

		.chart--avatars .row__track {
			height: 1.85rem;
		}

		.chart--avatars .row__value {
			font-size: 1.05rem;
		}

		.chart--flat .chart__header {
			margin-bottom: var(--space-3);
		}

		.chart--flat .chart__title-slot {
			min-height: 0;
		}

		.chart--flat .chart__rows {
			gap: var(--space-3);
		}

		.chart--flat .row {
			grid-template-columns: minmax(4.25rem, 5.5rem) minmax(0, 1fr);
			gap: var(--space-2) var(--space-3);
		}

		.chart--flat .row__label {
			font-size: 1rem;
		}

		.chart--flat .row__track {
			height: 2.85rem;
		}

		.chart--flat .row__meter {
			gap: 0.35rem;
		}

		.chart--flat .row__value {
			font-size: 1.0625rem;
		}

		.chart--flat .row--highlight.row--oxblood .row__value {
			font-size: 1.125rem;
		}
	}

	@media (max-width: 400px) {
		.chart--avatars {
			padding: var(--space-3) var(--space-2);
		}

		.chart--avatars .chart__rows {
			gap: 0.65rem;
		}

		.chart--avatars .row {
			grid-template-columns: minmax(3.25rem, 4.25rem) 2.35rem minmax(0, 1fr);
			gap: 0.45rem;
		}

		.chart--avatars .row__avatar {
			width: 2.35rem;
			height: 2.35rem;
		}

		.chart--avatars .row__track {
			height: 1.7rem;
		}

		.chart--avatars .row__value {
			font-size: 1rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.row__meter {
			transition: none;
		}
	}
</style>
