<script lang="ts">
	type Kind = 'image' | 'video' | 'logo' | 'icon' | 'silhouette' | 'bg';

	let {
		kind = 'image',
		label = '[Placeholder: media]',
		aspect = '16 / 9',
		tone = 'stone',
		fill = false
	}: {
		kind?: Kind;
		label?: string;
		aspect?: string;
		tone?: 'stone' | 'olive' | 'oxblood' | 'charcoal';
		/** Stretch to parent instead of locking aspect ratio (full-bleed stages). */
		fill?: boolean;
	} = $props();

	const fills: Record<string, string> = {
		stone: 'var(--color-pale-stone)',
		olive: 'color-mix(in srgb, var(--color-olive) 35%, var(--color-pale-stone))',
		oxblood: 'color-mix(in srgb, var(--color-oxblood) 28%, var(--color-pale-stone))',
		charcoal: 'color-mix(in srgb, var(--color-charcoal) 22%, var(--color-pale-stone))'
	};
</script>

<div
	class={['placeholder', { 'placeholder--fill': fill }]}
	style:--aspect={aspect}
	style:--fill={fills[tone] ?? fills.stone}
	role="img"
	aria-label={label}
>
	<svg class="glyph" viewBox="0 0 64 64" aria-hidden="true">
		{#if kind === 'video'}
			<rect x="8" y="14" width="48" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="2" />
			<polygon points="28,24 28,44 44,34" fill="currentColor" />
		{:else if kind === 'logo'}
			<rect x="10" y="22" width="44" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2" />
			<text x="32" y="36" text-anchor="middle" font-size="8" fill="currentColor">LOGO</text>
		{:else if kind === 'icon'}
			<circle cx="32" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="2" />
			<path d="M32 22v20M22 32h20" stroke="currentColor" stroke-width="2" />
		{:else if kind === 'silhouette'}
			<path
				d="M12 48 L20 20 L32 36 L44 16 L52 48 Z"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linejoin="round"
			/>
		{:else}
			<rect x="10" y="14" width="44" height="36" rx="3" fill="none" stroke="currentColor" stroke-width="2" />
			<circle cx="22" cy="26" r="4" fill="currentColor" />
			<path d="M10 42 L24 30 L34 38 L44 28 L54 42" fill="none" stroke="currentColor" stroke-width="2" />
		{/if}
	</svg>
	<span class="label">{label}</span>
</div>

<style>
	.placeholder {
		aspect-ratio: var(--aspect);
		width: 100%;
		display: grid;
		place-content: center;
		gap: 0.5rem;
		padding: 1rem;
		background: var(--fill);
		color: var(--color-charcoal);
		border: 1px dashed color-mix(in srgb, var(--color-charcoal) 25%, transparent);
		text-align: center;
	}

	.placeholder--fill {
		aspect-ratio: auto;
		height: 100%;
		min-height: 100%;
		border: none;
		border-radius: 0;
	}

	.glyph {
		width: min(3.5rem, 18%);
		height: auto;
		opacity: 0.55;
		margin-inline: auto;
	}

	.label {
		font-size: 0.78rem;
		line-height: 1.35;
		max-width: 28ch;
		margin-inline: auto;
		opacity: 0.8;
	}
</style>
