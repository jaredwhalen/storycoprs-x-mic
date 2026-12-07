<script lang="ts">
	import type { Bar } from '#lib/content/types.ts';

	let {
		title,
		bars = [],
		unit = '%'
	}: {
		title?: string;
		bars?: Bar[];
		/** Fallback unit when a bar does not define one. */
		unit?: string;
	} = $props();

	let visible = $state(false);

	/** Grow bars once the chart scrolls into view. */
	function revealOnView(node: HTMLElement) {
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
			{ threshold: 0.35 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}

	const values = $derived(bars.map((b) => Number(b.value) || 0));
	/** Whole-number percentages scale against 100; small decimals (e.g. CTR) scale to the max. */
	const scaleMax = $derived.by(() => {
		const top = Math.max(0, ...values);
		return top > 1 ? 100 : top * 1.05 || 1;
	});

	function width(value: number | string | undefined): number {
		return Math.min(100, ((Number(value) || 0) / scaleMax) * 100);
	}

	function highlighted(bar: Bar): boolean {
		return bar.highlight === true || bar.highlight === 'true';
	}
</script>

<figure class="chart" {@attach revealOnView}>
	{#if title}
		<figcaption class="chart__title">{title}</figcaption>
	{/if}
	<ul class="chart__rows">
		{#each bars as bar, i (bar.id ?? i)}
			<li class={['row', highlighted(bar) && 'row--highlight']}>
				<span class="row__label">{bar.label}</span>
				<span class="row__track">
					<span
						class={['row__bar', `row__bar--${bar.tone === 'control' ? 'control' : (bar.tone ?? 'olive')}`]}
						style:width="{visible ? width(bar.value) : 0}%"
						style:transition-delay="{i * 90}ms"
					></span>
				</span>
				<span class="row__value">{bar.value}{bar.unit ?? unit}</span>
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

	.chart__title {
		margin-bottom: var(--space-5);
		font-size: 1.125rem;
		font-weight: var(--fw-bold);
		line-height: var(--lh-snug);
	}

	.chart__rows {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.row {
		display: grid;
		grid-template-columns: minmax(5.5rem, 8.5rem) minmax(0, 1fr) 3.75rem;
		align-items: center;
		gap: var(--space-4);
		font-size: var(--fs-sm);
	}

	.row__label {
		font-weight: var(--fw-semibold);
	}

	.row__track {
		height: 2.25rem;
		border-radius: var(--radius-pill);
		background: rgba(48, 62, 72, 0.07);
		overflow: hidden;
	}

	.row__bar {
		display: block;
		height: 100%;
		border-radius: var(--radius-pill);
		background: var(--color-olive);
		transition: width 0.9s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.row__bar--control {
		background: var(--color-control);
	}

	.row__bar--oxblood {
		background: var(--color-oxblood);
	}

	.row__value {
		font-size: 1.125rem;
		font-weight: var(--fw-bold);
		text-align: right;
	}

	.row--highlight .row__label {
		font-weight: var(--fw-bold);
	}

	.row--highlight .row__track {
		box-shadow: 0 0 0 3px var(--color-cream), 0 0 0 5px var(--color-olive);
	}

	.row--highlight .row__value {
		color: var(--color-olive);
		font-size: 1.375rem;
	}

	@media (max-width: 560px) {
		.chart {
			padding: var(--space-5) var(--space-4);
		}

		.row {
			grid-template-columns: minmax(0, 1fr) 3.5rem;
			grid-template-areas:
				'label value'
				'track track';
			gap: var(--space-2) var(--space-3);
		}

		.row__label {
			grid-area: label;
		}

		.row__value {
			grid-area: value;
		}

		.row__track {
			grid-area: track;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.row__bar {
			transition: none;
		}
	}
</style>
