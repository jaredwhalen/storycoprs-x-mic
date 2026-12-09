import process from 'node:process';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

/** GitHub Pages / StoryCorps subdirectory — set BASE_PATH=/your-subdir at build time. */
const rawBase = process.argv.includes('dev') ? '' : (process.env.BASE_PATH ?? '');
const base = (
	rawBase === '' || rawBase.startsWith('/') ? rawBase : `/${rawBase}`
).replace(/\/$/, '') as '' | `/${string}`;

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({
				fallback: '404.html',
				pages: 'build',
				assets: 'build',
				precompress: false,
				strict: true
			}),
			paths: {
				base,
				/*
				 * Absolute (base-prefixed) asset URLs. Relative ones break when used in
				 * CSS `url()` via custom properties — browsers resolve them against the
				 * stylesheet (`_app/immutable/assets/…`), not the page.
				 */
				relative: false
			}
		})
	],
	/* Lucide ships raw .svelte icons — Vite must compile them for SSR. */
	ssr: {
		noExternal: ['@lucide/svelte']
	}
});
