<script lang="ts">
	let {
		value,
		label,
		size = 'xl',
		tone = 'charcoal',
		align = 'center'
	}: {
		value?: string;
		label?: string;
		size?: 'xl' | 'lg';
		tone?: 'charcoal' | 'olive' | 'oxblood' | 'cream';
		align?: 'center' | 'left';
	} = $props();
</script>

<div class={['stat', `stat--${size}`, `stat--${tone}`, `stat--${align}`]}>
	<p class="stat__value">{value}</p>
	{#if label}
		<p class="stat__label">{label}</p>
	{/if}
</div>

<style>
	.stat {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.stat--center {
		align-items: center;
		text-align: center;
	}

	.stat--left {
		align-items: flex-start;
		text-align: left;
	}

	.stat__value {
		font-size: var(--fs-stat);
		font-weight: var(--fw-bold);
		line-height: 0.9;
		letter-spacing: -0.04em;
		color: var(--tone);
	}

	.stat--lg .stat__value {
		font-size: var(--fs-stat-md);
	}

	.stat__label {
		max-width: 28rem;
		font-size: var(--fs-lead);
		font-weight: var(--fw-semibold);
		line-height: var(--lh-snug);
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
</style>
