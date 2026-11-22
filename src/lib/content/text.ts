/** True when a fixture value is an intentional media/asset placeholder. */
export function isPlaceholder(value: string | undefined | null): boolean {
	return Boolean(value?.trim().startsWith('[Placeholder'));
}

/** Return real copy only — omit missing or placeholder text fields. */
export function realText(value: string | undefined | null): string | undefined {
	const trimmed = value?.trim();
	if (!trimmed || isPlaceholder(trimmed)) return undefined;
	return trimmed;
}

/** Keep known-missing media labels; fall back when empty. */
export function mediaLabel(value: string | undefined | null, fallback: string): string {
	const trimmed = value?.trim();
	if (trimmed) return trimmed;
	return fallback;
}
