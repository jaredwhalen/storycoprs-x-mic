<script lang="ts">
	import type { Bar } from '../content/types.ts';

	let {
		title = '[Placeholder: chart title]',
		bars = [],
		progress = 1,
		scrollTied = false
	}: {
		title?: string;
		bars?: Bar[];
		/** 0–1 stage progress; when scrollTied, drives bar fill. */
		progress?: number;
		scrollTied?: boolean;
	} = $props();

	const max = $derived(
		Math.max(
			1,
			...bars.map((b) => {
				const n = typeof b.value === 'number' ? b.value : Number(b.value);
				return Number.isFinite(n) ? n : 0;
			})
		)
	);

	const reveal = $derived(scrollTied ? Math.min(1, Math.max(0, progress)) : 1);

	function widthPct(value: Bar['value']): number {
		const n = typeof value === 'number' ? value : Number(value);
		if (!Number.isFinite(n)) return 0;
		const target = Math.max(2, Math.round((n / max) * 100));
		return Math.round(target * reveal);
	}

	function displayValue(bar: Bar): string {
		const unit = bar.unit ?? '%';
		const n = typeof bar.value === 'number' ? bar.value : Number(bar.value);
		if (!Number.isFinite(n)) return String(bar.value ?? '');
		return `${n}${unit}`;
	}

	function barOpacity(index: number): number {
		if (!scrollTied) return 1;
		const start = index / Math.max(1, bars.length);
		const span = 1 / Math.max(1, bars.length);
		const local = Math.min(1, Math.max(0, (reveal - start) / span));
		return 0.35 + local * 0.65;
	}
</script>

<div class={['chart', { 'chart--scroll': scrollTied }]} style:--reveal={String(reveal)}>
	{#if title}
		<h3 class="chart__title">{title}</h3>
	{/if}
	<ul class="chart__list">
		{#each bars as bar, i (bar.label ?? i)}
			<li
				class={['chart__row', { 'chart__row--highlight': Boolean(bar.highlight) }]}
				style:opacity={barOpacity(i)}
			>
				<span class="chart__label">{bar.label ?? `[Placeholder: bar ${i + 1}]`}</span>
				<div class="chart__track">
					<div
						class="chart__bar"
						data-tone={bar.tone ?? 'olive'}
						style:width="{widthPct(bar.value)}%"
					></div>
				</div>
				<span class={['chart__value', { 'chart__value--dim': scrollTied && reveal < 0.2 }]}>
					{displayValue(bar)}
				</span>
			</li>
		{/each}
	</ul>
	{#if scrollTied}
		<p class="chart__note">Bars fill as you scroll through this stage.</p>
	{/if}
</div>

<style>
	.chart {
		padding: 1.25rem 1.35rem;
		background: color-mix(in srgb, var(--color-white) 80%, var(--color-pale-stone));
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 12%, transparent);
	}

	.chart--scroll {
		background: color-mix(in srgb, var(--color-cream) 88%, var(--color-white));
		box-shadow: 0 18px 48px rgba(48, 62, 72, 0.14);
	}

	.chart__title {
		margin: 0 0 1rem;
		font-size: 1.05rem;
	}

	.chart__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}

	.chart__row {
		display: grid;
		grid-template-columns: minmax(6rem, 9rem) 1fr auto;
		gap: 0.65rem;
		align-items: center;
		transition: opacity 200ms ease;
	}

	.chart__label {
		font-size: 0.9rem;
	}

	.chart__track {
		height: 0.85rem;
		background: color-mix(in srgb, var(--color-pale-stone) 80%, var(--color-charcoal));
		overflow: hidden;
	}

	.chart__bar {
		height: 100%;
		min-width: 0;
		background: linear-gradient(90deg, #3d4e42, var(--color-olive));
		transition: width 120ms linear;
	}

	.chart__bar[data-tone='control'] {
		background: var(--color-control);
	}

	.chart__bar[data-tone='oxblood'] {
		background: var(--color-oxblood);
	}

	.chart__row--highlight .chart__label {
		font-weight: 700;
	}

	.chart__value {
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		font-size: 0.92rem;
		min-width: 3.2rem;
		text-align: right;
		transition: opacity 200ms ease;
	}

	.chart__value--dim {
		opacity: 0.35;
	}

	.chart__note {
		margin: 0.9rem 0 0;
		font-size: 0.75rem;
		font-style: italic;
		opacity: 0.7;
	}

	@media (max-width: 560px) {
		.chart__row {
			grid-template-columns: 1fr auto;
			grid-template-areas:
				'label value'
				'track track';
		}

		.chart__label {
			grid-area: label;
		}

		.chart__value {
			grid-area: value;
		}

		.chart__track {
			grid-area: track;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chart__bar,
		.chart__row,
		.chart__value {
			transition: none;
		}
	}
</style>
