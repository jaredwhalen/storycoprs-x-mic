<script lang="ts">
	import { appPath } from '../paths.ts';
	import PlaceholderMedia from './PlaceholderMedia.svelte';

	let {
		watchLabel = 'Watch the videos',
		watchHref = '/videos',
		downloadLabel = 'Download the report',
		downloadHref = '#download-report'
	}: {
		watchLabel?: string;
		watchHref?: string;
		downloadLabel?: string;
		downloadHref?: string;
	} = $props();

	const homePath = $derived(appPath('/'));

	const videosPath = $derived(
		watchHref === '/videos' || watchHref === '/videos/' ? appPath('/videos') : watchHref
	);

	/** Keep download CTA on the report page so hash targets exist during prerender. */
	const downloadPath = $derived(
		downloadHref.startsWith('#') ? `${homePath}${downloadHref}` : downloadHref
	);
</script>

<header class="nav">
	<div class="nav__inner">
		<a class="nav__brands" href={homePath}>
			<span class="nav__logo">
				<PlaceholderMedia kind="logo" label="[Placeholder: StoryCorps logo]" aspect="3 / 1" tone="charcoal" />
			</span>
			<span class="nav__divider" aria-hidden="true"></span>
			<span class="nav__logo">
				<PlaceholderMedia
					kind="logo"
					label="[Placeholder: More in Common logo]"
					aspect="3 / 1"
					tone="charcoal"
				/>
			</span>
		</a>

		<nav class="nav__actions" aria-label="Primary">
			<a class="btn btn--ghost" href={videosPath}>{watchLabel}</a>
			<a class="btn" href={downloadPath}>{downloadLabel}</a>
		</nav>
	</div>
</header>

<style>
	.nav {
		position: sticky;
		top: 0;
		z-index: 40;
		height: var(--nav-height);
		background: var(--color-charcoal);
		color: var(--color-white);
		box-shadow: 0 1px 0 rgba(0, 0, 0, 0.18);
	}

	.nav__inner {
		max-width: var(--content-max);
		height: 100%;
		margin-inline: auto;
		padding-inline: var(--section-pad-x);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.nav__brands {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
		text-decoration: none;
		color: inherit;
	}

	.nav__logo {
		width: clamp(5.5rem, 14vw, 8rem);
	}

	.nav__logo :global(.placeholder) {
		aspect-ratio: 3 / 1;
		min-height: 2.1rem;
		padding: 0.2rem 0.35rem;
		background: rgba(255, 255, 255, 0.08);
		border-color: rgba(255, 255, 255, 0.25);
		color: rgba(255, 255, 255, 0.85);
	}

	.nav__logo :global(.label) {
		font-size: 0.55rem;
	}

	.nav__logo :global(.glyph) {
		display: none;
	}

	.nav__divider {
		width: 1px;
		height: 1.6rem;
		background: rgba(255, 255, 255, 0.35);
		flex-shrink: 0;
	}

	.nav__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 0.5rem;
	}

	@media (max-width: 720px) {
		.nav {
			height: auto;
			min-height: var(--nav-height);
		}

		.nav__inner {
			flex-direction: column;
			align-items: stretch;
			padding-block: 0.65rem;
		}

		.nav__actions {
			justify-content: stretch;
		}

		.nav__actions :global(.btn) {
			flex: 1;
			text-align: center;
		}
	}
</style>
