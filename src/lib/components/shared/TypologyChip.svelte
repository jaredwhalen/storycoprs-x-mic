<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import { assetUrl } from '#lib/paths.ts';
	import { typologyAccent, type TypologyId } from '#lib/typology.ts';

	let {
		id,
		label,
		icon,
		class: className
	}: {
		id: TypologyId;
		label: string;
		icon: string;
		class?: ClassValue;
	} = $props();
</script>

<span
	class={['typology-chip', className]}
	style:--accent={typologyAccent(id)}
	data-chip-id={id}
>
	<img class="typology-chip__icon" src={assetUrl(icon)} width="36" height="36" alt="" />
	<span class="typology-chip__label">{label}</span>
</span>

<style>
	.typology-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		vertical-align: middle;
		padding: 0.35rem 0.65rem 0.4rem 0.4rem;
		border-top: 4px solid var(--accent);
		border-radius: 0.35rem;
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		color: var(--color-charcoal);
		white-space: nowrap;
	}

	.typology-chip__icon {
		display: block;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 0.25rem;
		object-fit: contain;
	}

	.typology-chip__label {
		/* Larger than typology card labels (~1.05rem) so the morph ends bigger. */
		font-size: clamp(1.35rem, 1.15rem + 0.55vw, 1.75rem);
		font-weight: var(--fw-bold);
		line-height: 1.1;
	}
</style>
