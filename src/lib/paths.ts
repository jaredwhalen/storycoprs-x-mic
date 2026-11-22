import { resolve } from '$app/paths';

/**
 * Kit 3 `resolve` typing is awkward for param-less routes (`{}` vs `Record<string, never>`).
 * Runtime only needs the route id; cast keeps svelte-check quiet.
 */
export function appPath(route: '/' | '/videos'): string {
	return (resolve as (id: typeof route, params?: Record<string, never>) => string)(route, {});
}
