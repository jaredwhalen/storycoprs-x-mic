<script lang="ts">
	import ChartSlide from '#lib/components/shared/ChartSlide.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';

	let props: SlideProps = $props();
</script>

<ChartSlide
	{...props}
	flourish={{
		name: 'spiral-oxblood-tr',
		top: '0',
		right: '0',
		width: 'clamp(9rem, 20vw, 18rem)'
	}}
/>
