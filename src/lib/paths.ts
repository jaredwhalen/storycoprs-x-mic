import { asset, resolve } from '$app/paths';

/**
 * Kit 3 `resolve` typing is awkward for param-less routes (`{}` vs `Record<string, never>`).
 * Runtime only needs the route id; cast keeps svelte-check quiet.
 */
export function appPath(route: '/' | '/videos'): string {
	return (resolve as (id: typeof route, params?: Record<string, never>) => string)(route, {});
}

/** Deep link into `/videos?v=<id>` for share / open-from-URL. */
export function videoSharePath(videoId: string): string {
	return `${appPath('/videos')}?v=${encodeURIComponent(videoId)}`;
}

/** Absolute URL for Web Share / clipboard (client-only; falls back to the path). */
export function absoluteUrl(pathOrUrl: string): string {
	if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(pathOrUrl)) return pathOrUrl;
	if (typeof window === 'undefined') return pathOrUrl;
	return new URL(pathOrUrl, window.location.origin).href;
}

/**
 * Resolve a `static/` file (e.g. `/media/figma/decor/x.svg`) with the configured base path.
 * Accepts paths coming from ArchieML copy, so the argument is a plain string.
 */
function encodeStaticPath(path: string): string {
	return path
		.replace(/^\//, '')
		.split('/')
		.map((segment) => {
			let decoded = segment;
			try {
				decoded = decodeURIComponent(segment);
			} catch {
				/* keep raw segment */
			}
			/*
			 * Vite static serves filenames with literal `&` (200) but 404s on `%26`.
			 * Still percent-encode spaces and other unsafe chars.
			 */
			return encodeURIComponent(decoded).replace(/%26/g, '&');
		})
		.join('/');
}

export function assetUrl(path: string | undefined | null): string {
	if (!path) return '';
	if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path) || path.startsWith('data:')) return path;
	return (asset as (file: string) => string)(encodeStaticPath(path));
}
