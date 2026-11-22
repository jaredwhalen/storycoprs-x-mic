<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		tone = 'cream',
		align = 'center',
		width = 'default',
		children
	}: {
		tone?: 'cream' | 'ink' | 'glass' | 'transparent';
		align?: 'center' | 'left' | 'right';
		width?: 'default' | 'narrow' | 'wide';
		children?: Snippet;
	} = $props();
</script>

<div class="panel" data-tone={tone} data-align={align} data-width={width}>
	{#if children}
		{@render children()}
	{/if}
</div>

<style>
	.panel {
		width: min(100%, var(--panel-max, 42rem));
		padding: clamp(1.25rem, 3vw, 2rem);
		border-radius: 0.2rem;
	}

	.panel[data-width='narrow'] {
		--panel-max: 32rem;
	}

	.panel[data-width='wide'] {
		--panel-max: 56rem;
	}

	.panel[data-align='center'] {
		margin-inline: auto;
		text-align: center;
	}

	.panel[data-align='left'] {
		margin-right: auto;
		text-align: left;
	}

	.panel[data-align='right'] {
		margin-left: auto;
		text-align: right;
	}

	.panel[data-tone='cream'] {
		background: color-mix(in srgb, var(--color-cream) 92%, transparent);
		color: var(--color-charcoal);
		box-shadow: 0 12px 40px rgba(48, 62, 72, 0.12);
	}

	.panel[data-tone='ink'] {
		background: color-mix(in srgb, var(--color-charcoal) 88%, transparent);
		color: var(--color-cream);
		box-shadow: 0 12px 40px rgba(0, 0, 0, 0.28);
	}

	.panel[data-tone='glass'] {
		background: color-mix(in srgb, var(--color-white) 78%, transparent);
		backdrop-filter: blur(8px);
		color: var(--color-charcoal);
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 12%, transparent);
	}

	.panel[data-tone='transparent'] {
		background: transparent;
		padding-inline: 0;
		box-shadow: none;
	}

	.panel :global(h1),
	.panel :global(h2) {
		margin: 0 0 0.85rem;
		text-wrap: balance;
	}

	.panel :global(.placeholder-copy) {
		margin-bottom: 0;
	}

	.panel[data-tone='ink'] :global(.placeholder-copy),
	.panel[data-tone='ink'] :global(.source-note) {
		color: color-mix(in srgb, var(--color-cream) 72%, transparent);
	}

	@media (prefers-reduced-motion: reduce) {
		.panel[data-tone='glass'] {
			backdrop-filter: none;
		}
	}
</style>
