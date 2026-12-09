import flubber from 'flubber';
import {
	EXPERIMENT_CARD_IDS,
	EXPERIMENT_FRAME_COLORS,
	type ExperimentCardId
} from '#lib/experimentMedia.ts';

const { interpolate } = flubber;

export type ExperimentFrame = {
	viewBox: string;
	width: number;
	height: number;
	stroke: string;
	strokeWidth: number;
	d: string;
};

/** Hand-drawn Figma frames (blue / coral / olive). Control = horizontal mirror of blue. */
const FRAME_BLUE: ExperimentFrame = {
	viewBox: '0 0 234 411',
	width: 234,
	height: 411,
	stroke: EXPERIMENT_FRAME_COLORS.walls,
	strokeWidth: 5,
	d: 'M29.5113 3.45195C85.6565 0.154296 144.475 6.74961 200.62 3.45195C217.999 3.45195 227.356 11.1465 227.356 25.4363C230.03 134.259 223.346 238.685 227.356 339.813C228.693 361.797 236.714 372.789 226.019 379.385C216.662 384.881 205.967 371.69 216.662 365.095C226.019 359.599 231.366 383.782 224.682 399.171C219.335 409.064 205.967 407.964 187.252 407.964C133.781 410.163 80.3093 404.667 29.5113 407.964C10.7963 409.064 2.77556 399.171 2.77556 381.583C5.44914 277.157 0.101984 172.732 4.11235 68.3058C5.44914 43.0238 1.43877 27.6348 2.77556 16.6426C4.11235 7.84882 12.1331 3.45195 29.5113 3.45195Z'
};

const FRAME_CORAL: ExperimentFrame = {
	viewBox: '0 0 233 410',
	width: 233,
	height: 410,
	stroke: EXPERIMENT_FRAME_COLORS.griffin,
	strokeWidth: 4,
	d: 'M34.0547 4.69224C23.3056 3.59775 12.5566 -1.87472 4.49487 6.88122C-3.56689 15.6372 12.5566 26.5821 20.6184 17.8262C28.6802 9.07021 3.15124 2.50325 3.15124 24.3931C0.46399 113.047 9.86938 184.189 3.15124 255.331C-0.879637 299.111 7.18212 342.891 4.49487 381.198C3.15124 398.71 12.5566 408.56 31.3674 407.466C85.1125 404.182 141.545 409.655 200.664 407.466C219.475 407.466 230.224 399.804 230.224 383.387C227.537 277.221 232.911 167.772 230.224 61.6059C228.881 36.4325 231.568 22.2041 228.881 13.4482C226.193 6.88123 216.788 4.69224 200.664 4.69224C144.232 6.88122 87.7997 2.50325 34.0547 4.69224Z'
};

const FRAME_OLIVE: ExperimentFrame = {
	viewBox: '0 0 233 410',
	width: 233,
	height: 410,
	stroke: EXPERIMENT_FRAME_COLORS['jelks-drew'],
	strokeWidth: 4,
	d: 'M27.0546 3.08245C83.9744 -0.214148 149.026 5.28017 203.235 3.08245C220.853 3.08245 230.34 10.7745 230.34 25.0597C233.05 122.859 226.274 216.262 230.34 309.666C231.695 348.126 228.984 372.301 230.34 385.487C230.34 400.871 216.787 409.662 200.525 407.465C185.617 405.267 182.906 388.784 196.459 386.586C208.656 384.388 212.722 405.267 186.972 407.465C135.473 409.662 81.2639 404.168 29.7651 407.465C10.7918 408.563 2.66038 398.674 2.66038 383.29C-0.0500882 282.194 6.72608 183.296 2.66038 84.3984C1.30515 53.6302 4.01561 34.9495 2.66038 25.0597C2.66038 10.7745 10.7918 3.08245 27.0546 3.08245Z'
};

/** Charcoal mirror of the blue frame so Control isn’t a duplicate silhouette. */
const FRAME_CONTROL: ExperimentFrame = {
	viewBox: '0 0 234 411',
	width: 234,
	height: 411,
	stroke: EXPERIMENT_FRAME_COLORS.control,
	strokeWidth: 4,
	d: 'M204.4887 3.45195C148.3435 0.154296 89.525 6.74961 33.38 3.45195C16.001 3.45195 6.644 11.1465 6.644 25.4363C3.97 134.259 10.654 238.685 6.644 339.813C5.307 361.797 -2.714 372.789 7.981 379.385C17.338 384.881 28.033 371.69 17.338 365.095C7.981 359.599 2.634 383.782 9.318 399.171C14.665 409.064 28.033 407.964 46.748 407.964C100.219 410.163 153.6907 404.667 204.4887 407.964C223.2037 409.064 231.22444 399.171 231.22444 381.583C228.55086 277.157 233.89802 172.732 229.88765 68.3058C228.55086 43.0238 232.56123 27.6348 231.22444 16.6426C229.88765 7.84882 221.8669 3.45195 204.4887 3.45195Z'
};

export const EXPERIMENT_FRAMES: Record<ExperimentCardId, ExperimentFrame> = {
	walls: FRAME_BLUE,
	griffin: FRAME_CORAL,
	'jelks-drew': FRAME_OLIVE,
	control: FRAME_CONTROL
};

/**
 * Ellipse inscribed in the frame viewBox.
 * With preserveAspectRatio="none" on a square on-screen box, this reads as a circle.
 */
export function circlePathForFrame(frame: ExperimentFrame, pad = 3): string {
	const cx = frame.width / 2;
	const cy = frame.height / 2;
	const rx = Math.max(1, frame.width / 2 - pad);
	const ry = Math.max(1, frame.height / 2 - pad);
	return `M ${cx - rx},${cy} a ${rx},${ry} 0 1,0 ${rx * 2},0 a ${rx},${ry} 0 1,0 ${-rx * 2},0 Z`;
}

export type FrameMorph = (t: number) => string;

/** Precomputed organic → circle interpolators (one per card). */
export const EXPERIMENT_FRAME_MORPHS: Record<ExperimentCardId, FrameMorph> = Object.fromEntries(
	EXPERIMENT_CARD_IDS.map((id) => {
		const frame = EXPERIMENT_FRAMES[id];
		const to = circlePathForFrame(frame);
		const morph = interpolate(frame.d, to, { maxSegmentLength: 4 });
		return [id, morph as FrameMorph];
	})
) as Record<ExperimentCardId, FrameMorph>;

export function morphExperimentFrame(id: ExperimentCardId, t: number): string {
	const clamped = Math.min(1, Math.max(0, t));
	// Keep the exact Figma path at the hard cut — flubber resamples even at tiny t.
	if (clamped < 0.02) return EXPERIMENT_FRAMES[id].d;
	if (clamped > 0.98) return circlePathForFrame(EXPERIMENT_FRAMES[id]);
	return EXPERIMENT_FRAME_MORPHS[id](clamped);
}
