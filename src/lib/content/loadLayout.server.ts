import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { SiteLayout } from './layoutTypes';

const LAYOUT_PATH = join(process.cwd(), 'src/content/layout.json');

/**
 * Load local presentation layout (scrolly heights, media tone, panels, etc.).
 * Call only from server / prerender load functions — uses `node:fs`.
 */
export async function loadLayout(): Promise<SiteLayout> {
	const raw = await readFile(LAYOUT_PATH, 'utf8');
	return JSON.parse(raw) as SiteLayout;
}
