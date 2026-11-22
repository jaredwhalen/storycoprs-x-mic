<script lang="ts">
	import type { Bar } from '../content/types.ts';

	let {
		title = '[Placeholder: chart title]',
		bars = []
	}: {
		title?: string;
		bars?: Bar[];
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

	function widthPct(value: Bar['value']): number {
		const n = typeof value === 'number' ? value : Number(value);
		if (!Number.isFinite(n)) return 0;
		return Math.max(2, Math.round((n / max) * 100));
	}

	function displayValue(bar: Bar): string {
		const unit = bar.unit ?? '%';
		const n = typeof bar.value === 'number' ? bar.value : Number(bar.value);
		if (!Number.isFinite(n)) return String(bar.value ?? '');
		return `${n}${unit}`;
	}
</script>

<div class="chart">
	{#if title}
		<h3 class="chart__title">{title}</h3>
	{/if}
	<ul class="chart__list">
		{#each bars as bar, i (bar.label ?? i)}
			<li class={['chart__row', { 'chart__row--highlight': Boolean(bar.highlight) }]}>
				<span class="chart__label">{bar.label ?? `[Placeholder: bar ${i + 1}]`}</span>
				<div class="chart__track">
					<div
						class="chart__bar"
						data-tone={bar.tone ?? 'olive'}
						style:width="{widthPct(bar.value)}%"
					></div>
				</div>
				<span class="chart__value">{displayValue(bar)}</span>
			</li>
		{/each}
	</ul>
	<p class="chart__note">Scroll-friendly stub — reveal animation TBD.</p>
</div>

<style>
	.chart {
		padding: 1.25rem 1.35rem;
		background: color-mix(in srgb, var(--color-white) 80%, var(--color-pale-stone));
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 12%, transparent);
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
		min-width: 0.35rem;
		background: linear-gradient(90deg, #3d4e42, var(--color-olive));
		transition: width 600ms ease;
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
</style>
