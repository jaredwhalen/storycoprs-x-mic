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
		gap: 0.65rem;
		max-width: 30rem;
	}

	.stat__value {
		margin: 0;
		font-family: var(--font-sans);
		font-weight: 700;
		line-height: 0.95;
		letter-spacing: -0.04em;
		color: var(--color-oxblood);
	}

	.stat[data-size='md'] .stat__value {
		font-size: clamp(2.6rem, 6.5vw, 3.6rem);
	}

	.stat[data-size='lg'] .stat__value {
		font-size: clamp(3.6rem, 9.5vw, 5.75rem);
	}

	.stat[data-size='xl'] .stat__value {
		font-size: clamp(4.25rem, 12vw, 6.75rem);
	}

	.stat__label {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 1.125rem;
		font-weight: 500;
		line-height: 1.55;
		letter-spacing: 0.01em;
		max-width: 30ch;
	}
</style>
