<script lang="ts">
	import { appPath, assetUrl } from '#lib/paths.ts';

	const year = new Date().getFullYear();
</script>

<footer class="footer">
	<div class="footer__inner">
		<a class="footer__brand" href={appPath('/')} aria-label="StoryCorps and More in Common — home">
			<img
				class="footer__logo footer__logo--sc"
				src={assetUrl('/media/figma/nav/logo-storycorps.svg')}
				width="115"
				height="73"
				alt="StoryCorps"
			/>
			<span class="footer__divider" aria-hidden="true"></span>
			<img
				class="footer__logo footer__logo--mic"
				src={assetUrl('/media/figma/nav/logo-mic.svg')}
				width="173"
				height="53"
				alt="More in Common"
			/>
		</a>

		<div class="footer__meta">
			<p class="footer__credit">A collaboration between StoryCorps and More in Common.</p>
			<p class="footer__links">
				<a href="https://storycorps.org/" target="_blank" rel="noreferrer">storycorps.org</a>
				<span aria-hidden="true">·</span>
				<a href="https://www.moreincommon.com/" target="_blank" rel="noreferrer">moreincommon.com</a>
			</p>
			<p class="footer__copy">© {year}</p>
		</div>
	</div>
</footer>

<style>
	.footer {
		position: relative;
		z-index: 1;
		background: var(--color-charcoal);
		color: var(--color-cream);
		border-top: 1px solid rgba(245, 240, 232, 0.1);
	}

	.footer__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-6);
		max-width: var(--frame-max);
		margin-inline: auto;
		padding: var(--space-7) var(--gutter);
	}

	.footer__brand {
		display: flex;
		align-items: center;
		gap: var(--space-4);
		min-width: 0;
		text-decoration: none;
	}

	.footer__logo--sc {
		height: 2.5rem;
		width: auto;
	}

	.footer__logo--mic {
		height: 1.85rem;
		width: auto;
	}

	.footer__divider {
		flex: none;
		width: 1px;
		height: 2.25rem;
		background: rgba(245, 240, 232, 0.28);
	}

	.footer__meta {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--space-2);
		text-align: right;
	}

	.footer__credit,
	.footer__copy {
		margin: 0;
		font-size: var(--fs-sm);
		line-height: 1.45;
		color: rgba(245, 240, 232, 0.72);
	}

	.footer__links {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 0.45rem;
		margin: 0;
		font-size: var(--fs-sm);
		line-height: 1.4;
	}

	.footer__links a {
		color: var(--color-cream);
		text-decoration: none;
		border-bottom: 1px solid rgba(245, 240, 232, 0.35);
	}

	.footer__links a:hover {
		border-bottom-color: var(--color-cream);
	}

	@media (max-width: 720px) {
		.footer__inner {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--space-5);
			padding-block: var(--space-6);
		}

		.footer__meta {
			align-items: flex-start;
			text-align: left;
		}

		.footer__links {
			justify-content: flex-start;
		}

		.footer__logo--sc {
			height: 2.1rem;
		}

		.footer__logo--mic {
			height: 1.5rem;
		}
	}
</style>
