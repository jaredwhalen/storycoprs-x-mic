/** Shared Section 3→4 bridge progress (0→1). */
export const typologyBridge = $state({
	p: 0
});

/**
 * Pin-progress fraction through `#typology` where the morph scrub begins.
 * Higher = longer fully-visible interactive hold before transition.
 */
export const BRIDGE_START = 0.72;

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
	const bridgeAt = range * BRIDGE_START;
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
