import { asset, resolve } from '$app/paths';

/**
 * Kit 3 `resolve` typing is awkward for param-less routes (`{}` vs `Record<string, never>`).
 * Runtime only needs the route id; cast keeps svelte-check quiet.
 */
export function appPath(route: '/' | '/videos'): string {
	return (resolve as (id: typeof route, params?: Record<string, never>) => string)(route, {});
}

/**
 * Resolve a `static/` file (e.g. `/media/figma/decor/x.svg`) with the configured base path.
 * Accepts paths coming from ArchieML copy, so the argument is a plain string.
 */
export function assetUrl(path: string | undefined | null): string {
	if (!path) return '';
	if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path) || path.startsWith('data:')) return path;
	return (asset as (file: string) => string)(path.replace(/^\//, ''));
}
