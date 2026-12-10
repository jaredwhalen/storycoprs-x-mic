/** Shared Section 3→4 bridge progress (0→1). */
export const typologyBridge = $state({
	p: 0,
	/** Section 3→4 card scrub progress (0 until morph window opens). */
	morph: 0,
	/** True when bridge skips motion (cards stay interactive). */
	reduced: false
});

/**
 * Pin-progress fraction through `#typology` where the morph scrub begins.
 * Higher = longer fully-visible interactive hold before transition.
 */
export const BRIDGE_START = 0.72;

/**
 * On narrow viewports typology is unpinned + taller (2-col cards), so the
 * desktop 0.72 mark fires before the grid is fully in view. Start later.
 */
export const BRIDGE_START_NARROW = 0.92;

const NARROW_MQ = '(max-width: 720px)';

/** Active bridge-start fraction for the current viewport. */
export function bridgeStartFraction(): number {
	if (typeof matchMedia !== 'undefined' && matchMedia(NARROW_MQ).matches) {
		return BRIDGE_START_NARROW;
	}
	return BRIDGE_START;
}

/** Bridge `p` at which Uncertain/Obstructed chips are fully landed (morph complete). */
export const CHIPS_LANDED_AT = 0.7;

/**
 * Enter-progress on `#typology` by which card reveals should be fully opaque.
 * Keep in sync with Section3 `REVEAL_AT + card offset + REVEAL_SPAN` (~0.28+0.1+0.22).
 */
export const CARDS_REVEAL_DONE = 0.6;

/** Smooth-scroll typology to a fully-visible, pre-transition rest position. */
export function scrollToTypologyRest() {
	const typ = document.getElementById('typology');
	if (!typ) return;

	const vh = window.innerHeight;
	const y = window.scrollY;
	const range = Math.max(1, typ.offsetHeight - vh);
	const typDocTop = typ.getBoundingClientRect().top + y;

	// Pin distance where enter-progress hits CARDS_REVEAL_DONE.
	const revealDonePin = Math.max(0, CARDS_REVEAL_DONE * (range + vh) - vh);
	const bridgeAt = range * bridgeStartFraction();
	// Sit in the hold window: revealed, but well before morph starts.
	const restPin = Math.min(
		Math.max(revealDonePin, bridgeAt * 0.2),
		bridgeAt * 0.55
	);
	const target = typDocTop + restPin;

	if (Math.abs(y - target) > 12) {
		window.scrollTo({ top: target, behavior: 'smooth' });
	}
}
