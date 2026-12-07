<script lang="ts">
	import type { Column } from '#lib/content/types.ts';

	let { columns = [] }: { columns?: Column[] } = $props();

	/** Header colors follow Figma order: charcoal, oxblood, olive, uncertain blue. */
	const HEADERS = [
		'var(--color-charcoal)',
		'var(--color-oxblood)',
		'var(--color-olive)',
		'var(--type-uncertain)'
	];
</script>

<ul class="methods">
	{#each columns as column, i (column.id ?? i)}
		<li class="method" style:--header={HEADERS[i % HEADERS.length]}>
			<h3 class="method__title">{column.title}</h3>
			<p class="method__body">{column.body}</p>
		</li>
	{/each}
</ul>

<style>
	.methods {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-4);
		width: 100%;
	}

	.method {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
	}

	.method__title {
		display: flex;
		align-items: center;
		min-height: 4.5rem;
		padding: var(--space-4) var(--space-5);
		background: var(--header);
		color: var(--color-white);
		font-size: 1.125rem;
		line-height: 1.2;
	}

	.method__body {
		padding: var(--space-5);
		font-size: 0.9375rem;
		line-height: 1.55;
		color: var(--color-charcoal);
	}

	@media (max-width: 1100px) {
		.methods {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 600px) {
		.methods {
			grid-template-columns: minmax(0, 1fr);
		}

		.method__title {
			min-height: 0;
		}
	}
</style>
