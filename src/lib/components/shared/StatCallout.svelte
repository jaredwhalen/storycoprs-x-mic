<script lang="ts">
	import { bindCountUp, parseStatValue } from '#lib/countUp.ts';

	let {
		value = '',
		label,
		size = 'xl',
		tone = 'charcoal',
		align = 'left',
		/** `stack`: value above label. `row`: value | label on one line. */
		layout = 'stack',
		/** Put the label above the number (Figma belonging columns). */
		labelAbove = false,
		/** Quick 0→target count when the callout scrolls into view. */
		countUp = false
	}: {
		value?: string;
		label?: string;
		size?: 'xl' | 'lg';
		tone?: 'charcoal' | 'olive' | 'oxblood' | 'cream';
		align?: 'center' | 'left';
		layout?: 'stack' | 'row';
		labelAbove?: boolean;
		countUp?: boolean;
	} = $props();

	let animated = $state('');
	const fallback = $derived(`0${parseStatValue(value)?.suffix ?? ''}`);
	const shown = $derived(countUp ? animated || fallback : value);
</script>

<div
	class={[
		'stat',
		`stat--${size}`,
		`stat--${tone}`,
		`stat--${align}`,
		`stat--${layout}`,
		labelAbove && 'stat--label-above'
	]}
	{@attach countUp ? bindCountUp(value, (next) => (animated = next)) : undefined}
>
	<p class="stat__value">{shown}</p>
	{#if label}
		<p class="stat__label">{label}</p>
	{/if}
</div>

<style>
	.stat {
		display: flex;
		gap: var(--space-3);
	}

	.stat--stack {
		flex-direction: column;
	}

	.stat--stack.stat--label-above {
		flex-direction: column-reverse;
		gap: var(--space-4);
	}

	.stat--row {
		flex-direction: row;
		align-items: center;
		gap: var(--space-7);
	}

	.stat--center {
		align-items: center;
		text-align: center;
	}

	.stat--left {
		text-align: left;
	}

	.stat--stack.stat--left {
		align-items: flex-start;
	}

	.stat--row.stat--left {
		justify-content: flex-start;
	}

	.stat__value {
		flex: 0 0 auto;
		margin: 0;
		font-size: var(--fs-stat);
		font-weight: var(--fw-bold);
		line-height: 0.9;
		letter-spacing: -0.04em;
		color: var(--tone);
		font-variant-numeric: tabular-nums;
	}

	.stat--lg .stat__value {
		font-size: var(--fs-stat-md);
	}

	.stat__label {
		flex: 1 1 auto;
		margin: 0;
		max-width: 28rem;
		font-size: var(--fs-lead);
		font-weight: var(--fw-regular);
		line-height: var(--lh-snug);
		color: var(--tone);
		text-wrap: pretty;
	}

	.stat--lg .stat__label {
		font-size: 1.0625rem;
	}

	.stat--charcoal {
		--tone: var(--color-charcoal);
	}

	.stat--olive {
		--tone: var(--color-olive);
	}

	.stat--oxblood {
		--tone: var(--color-oxblood);
	}

	.stat--cream {
		--tone: var(--color-cream);
	}

	@media (max-width: 720px) {
		.stat--row {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--space-4);
		}

		/* Full-width stack — room for a larger figure than the side-by-side lg size. */
		.stat--row.stat--lg .stat__value {
			font-size: clamp(4.75rem, 2.5rem + 14vw, 7rem);
		}
	}
</style>
