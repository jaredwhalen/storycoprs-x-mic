/**
 * Multi-step survey chart (PositiveDifference) — three beats share one sticky stage.
 * Thresholds are enter-mode `data-progress` cutovers after the chart has landed.
 */
export const SURVEY_CHART_STAGE_ID = 'positive-difference';

export const SURVEY_CHART_BEAT_SLUGS = [
	'positive-difference',
	'community-involvement',
	'comfort-volunteering'
] as const;

/** Enter-progress values where beat index advances (length = beats - 1). */
export const SURVEY_CHART_BEAT_THRESHOLDS = [0.48, 0.7] as const;

export type SurveyChartBeatSlug = (typeof SURVEY_CHART_BEAT_SLUGS)[number];

/** Fractional weights of the shared stage for each beat (sums to 1). */
export function surveyChartBeatWeights(): number[] {
	const cuts = [0, ...SURVEY_CHART_BEAT_THRESHOLDS, 1];
	const weights: number[] = [];
	for (let i = 0; i < cuts.length - 1; i++) {
		weights.push(Math.max(0.0001, cuts[i + 1]! - cuts[i]!));
	}
	return weights;
}

/** Beat index for an enter-mode progress value in [0, 1]. */
export function surveyChartBeatIndex(progress: number): number {
	let i = 0;
	for (let t = 0; t < SURVEY_CHART_BEAT_THRESHOLDS.length; t++) {
		if (progress >= SURVEY_CHART_BEAT_THRESHOLDS[t]!) i = t + 1;
	}
	return i;
}

/** Fill 0–1 within beat `index` given stage enter-progress `p`. */
export function surveyChartBeatFill(progress: number, index: number): number {
	const cuts = [0, ...SURVEY_CHART_BEAT_THRESHOLDS, 1];
	const start = cuts[index] ?? 0;
	const end = cuts[index + 1] ?? 1;
	const span = Math.max(0.0001, end - start);
	if (progress <= start) return 0;
	if (progress >= end) return 1;
	return (progress - start) / span;
}

/** Enter-progress at the start of a beat (for scroll targeting). */
export function surveyChartBeatStartProgress(index: number): number {
	if (index <= 0) return 0;
	return SURVEY_CHART_BEAT_THRESHOLDS[index - 1] ?? 0;
}
