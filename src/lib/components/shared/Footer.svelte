<script lang="ts">
	import { assetUrl } from '#lib/paths.ts';

	const year = new Date().getFullYear();
	const STORYCORPS_URL = 'https://storycorps.org/';
	const MIC_URL = 'https://www.moreincommon.com/';
</script>

<footer class="footer">
	<div class="footer__inner">
		<div class="footer__brand">
			<a class="footer__logo-link" href={STORYCORPS_URL} target="_blank" rel="noreferrer">
				<img
					class="footer__logo footer__logo--sc"
					src={assetUrl('/media/figma/nav/logo-storycorps.svg')}
					width="115"
					height="73"
					alt="StoryCorps"
				/>
			</a>
			<span class="footer__divider" aria-hidden="true"></span>
			<a class="footer__logo-link" href={MIC_URL} target="_blank" rel="noreferrer">
				<img
					class="footer__logo footer__logo--mic"
					src={assetUrl('/media/figma/nav/logo-mic.svg')}
					width="173"
					height="53"
					alt="More in Common"
				/>
			</a>
		</div>

		<div class="footer__meta">
			<p class="footer__credit">
				A collaboration between
				<a href={STORYCORPS_URL} target="_blank" rel="noreferrer">StoryCorps</a>
				and
				<a href={MIC_URL} target="_blank" rel="noreferrer">More in Common</a>.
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
	}

	.footer__logo-link {
		display: block;
		line-height: 0;
		flex-shrink: 0;
	}

	.footer__logo-link:focus-visible {
		outline: 2px solid var(--color-cream);
		outline-offset: 3px;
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

	.footer__credit a {
		color: var(--color-cream);
		text-decoration: none;
		border-bottom: 1px solid rgba(245, 240, 232, 0.35);
	}

	.footer__credit a:hover {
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

		.footer__logo--sc {
			height: 2.1rem;
		}

		.footer__logo--mic {
			height: 1.5rem;
		}
	}
</style>
