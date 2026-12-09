<script lang="ts">
	import { appPath, assetUrl } from '#lib/paths.ts';
	import type { SiteCopy } from '#lib/content/types.ts';

	let { nav }: { nav?: SiteCopy['nav'] } = $props();

	const watchLabel = $derived(nav?.watch_label ?? 'Watch the videos');
	const downloadLabel = $derived(nav?.download_label ?? 'Download the report');

	/** In-page hashes must still work from /videos/. */
	const downloadHref = $derived.by(() => {
		const href = nav?.download_href?.trim() || '#download-report';
		return href.startsWith('#') ? `${appPath('/')}${href}` : href;
	});
</script>

<header class="nav">
	<div class="nav__inner">
		<a class="nav__brand" href={appPath('/')} aria-label="StoryCorps and More in Common — home">
			<img
				class="nav__logo nav__logo--sc"
				src={assetUrl('/media/figma/nav/logo-storycorps.svg')}
				width="115"
				height="73"
				alt="StoryCorps"
			/>
			<span class="nav__divider" aria-hidden="true">
				<img src={assetUrl('/media/figma/nav/nav-divider.svg')} alt="" width="52" height="1" />
			</span>
			<img
				class="nav__logo nav__logo--mic"
				src={assetUrl('/media/figma/nav/logo-mic.svg')}
				width="173"
				height="53"
				alt="More in Common"
			/>
		</a>

		<nav class="nav__actions" aria-label="Primary">
			<a
				class="nav__btn nav__btn--download"
				href={downloadHref}
				style:--btn-bg="url({assetUrl('/media/figma/nav/btn-download.svg')})"
			>
				<img src={assetUrl('/media/figma/nav/icon-download.svg')} width="24" height="24" alt="" />
				<span class="nav__label">{downloadLabel}</span>
			</a>
			<a
				class="nav__btn nav__btn--watch"
				href={appPath('/videos')}
				style:--btn-bg="url({assetUrl('/media/figma/nav/btn-watch.svg')})"
			>
				<img src={assetUrl('/media/figma/nav/icon-play.svg')} width="24" height="24" alt="" />
				<span class="nav__label">{watchLabel}</span>
			</a>
		</nav>
	</div>
</header>

<style>
	.nav {
		position: sticky;
		top: 0;
		z-index: 50;
		height: var(--nav-height);
		background: var(--color-charcoal);
		color: var(--color-cream);
		box-shadow: 0 1px 0 rgba(245, 240, 232, 0.08);
	}

	.nav__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-5);
		height: 100%;
		max-width: var(--frame-max);
		margin-inline: auto;
		padding-inline: var(--gutter);
	}

	.nav__brand {
		display: flex;
		align-items: center;
		gap: var(--space-5);
		min-width: 0;
	}

	.nav__logo--sc {
		height: 3rem;
		width: auto;
	}

	.nav__logo--mic {
		height: 2.25rem;
		width: auto;
	}

	/* Figma divider is a horizontal hairline; rotate it into a vertical rule. */
	.nav__divider {
		position: relative;
		flex: none;
		width: 1px;
		height: 3.25rem;
		overflow: visible;
	}

	.nav__divider img {
		position: absolute;
		top: 0;
		left: 1px;
		width: 3.25rem;
		height: 1px;
		max-width: none;
		transform-origin: 0 0;
		transform: rotate(90deg);
	}

	.nav__actions {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.nav__btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		box-sizing: border-box;
		min-height: 3.1875rem;
		padding: 0 1.75rem;
		border: none;
		background-color: transparent;
		background-image: var(--btn-bg);
		background-position: center;
		background-size: 100% 100%;
		background-repeat: no-repeat;
		color: var(--color-cream);
		font-size: 1rem;
		font-weight: var(--fw-bold);
		line-height: 1;
		text-decoration: none;
		white-space: nowrap;
		transition:
			transform 0.15s ease,
			filter 0.15s ease;
	}

	.nav__btn--watch {
		min-width: 17.0625rem; /* Figma btn-watch.svg 273×51 */
	}

	.nav__btn--download {
		min-width: 20.25rem; /* Figma btn-download.svg 324×51 */
	}

	.nav__btn:hover {
		filter: brightness(1.12);
		transform: translateY(-1px);
	}

	.nav__btn img {
		width: 1.5rem;
		height: 1.5rem;
		flex: none;
	}

	@media (max-width: 960px) {
		.nav__logo--mic {
			height: 1.75rem;
		}

		.nav__logo--sc {
			height: 2.5rem;
		}

		.nav__btn {
			padding: 0 1.25rem;
			font-size: 0.875rem;
		}
	}

	@media (max-width: 720px) {
		:root {
			--nav-height: 4.25rem;
		}

		.nav__brand {
			gap: var(--space-3);
		}

		.nav__logo--sc {
			height: 2.25rem;
		}

		.nav__logo--mic {
			height: 1.5rem;
		}

		.nav__divider {
			height: 2.25rem;
		}

		.nav__divider img {
			width: 2.25rem;
		}

		/* Icon-only buttons on narrow screens; accessible name comes from the label. */
		.nav__btn,
		.nav__btn--watch,
		.nav__btn--download {
			min-width: 3.1875rem;
			padding: 0 0.875rem;
		}

		.nav__label {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
</style>
