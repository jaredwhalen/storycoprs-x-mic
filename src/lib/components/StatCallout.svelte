<script lang="ts">
	let {
		value = '',
		label = '',
		size = 'lg'
	}: {
		value?: string;
		label?: string;
		size?: 'md' | 'lg' | 'xl';
	} = $props();
</script>

{#if value || label}
	<div class="stat" data-size={size}>
		{#if value}
			<p class="stat__value">{value}</p>
		{/if}
		{#if label}
			<p class="stat__label">{label}</p>
		{/if}
	</div>
{/if}

<style>
	.stat {
		display: grid;
		gap: 0.35rem;
		max-width: 28rem;
	}

	.stat__value {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		line-height: 0.95;
		letter-spacing: -0.03em;
		color: var(--color-oxblood);
	}

	.stat[data-size='md'] .stat__value {
		font-size: clamp(2.4rem, 6vw, 3.4rem);
	}

	.stat[data-size='lg'] .stat__value {
		font-size: clamp(3.4rem, 9vw, 5.4rem);
	}

	.stat[data-size='xl'] .stat__value {
		font-size: clamp(4rem, 11vw, 6.5rem);
	}

	.stat__label {
		margin: 0;
		font-size: 1.05rem;
		line-height: 1.4;
		max-width: 28ch;
	}
</style>
