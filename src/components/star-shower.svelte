<script lang="ts">
	import { onMount } from 'svelte';

	// Canvas sharpness, simulation timing, and color-string precision.
	const MAX_PIXEL_RATIO = 2; // Maximum bitmap pixels per CSS pixel on each axis.
	const MAX_DELTA_TIME_SECONDS = 0.05; // Ensures we don't simulate more than given seconds.
	const MILLISECONDS_PER_SECOND = 1000;
	const ALPHA_PRECISION = 3;

	// Twinkly stars.
	const TWINKLE_AREA_PER_PARTICLE = 8000;
	const TWINKLE_MIN_RADIUS = 0.4;
	const TWINKLE_RADIUS_RANGE = 0.9;
	const TWINKLE_MIN_PHASE_SPEED = 0.4;
	const TWINKLE_PHASE_SPEED_RANGE = 1.2;
	const TWINKLE_MIN_OPACITY = 0.3;
	const TWINKLE_OPACITY_RANGE = 0.45;

	// Shooting-star direction and spawn definitions.
	const STAR_ANGLE_RADIANS = Math.PI * 0.78;
	const STAR_SPAWN_RATE_PER_SECOND = 1.3;
	const STAR_TOP_SPAWN_PROBABILITY = 0.6; // Percent of stars entering from the top. The rest enters from the side.
	const STAR_TOP_SPAWN_WIDTH_MULTIPLIER = 1.2;
	const STAR_RIGHT_SPAWN_OFFSET_RANGE = 80;
	const STAR_TOP_SPAWN_OFFSET = 20;
	const STAR_TOP_SPAWN_OFFSET_RANGE = 30;
	const STAR_RIGHT_SPAWN_HEIGHT_MULTIPLIER = 0.5;

	// Shooting-star motion, trail length, lifetime, and opacity.
	const STAR_MIN_SPEED = 280;
	const STAR_SPEED_RANGE = 300;
	const STAR_MIN_LIFETIME_SECONDS = 1.2;
	const STAR_LIFETIME_RANGE_SECONDS = 1.4;
	const STAR_MIN_OPACITY = 0.6;
	const STAR_OPACITY_RANGE = 0.4;

	// Shooting-star fading.
	const STAR_FADE_IN_LIFETIME_END = 0.15; // Fade in ends at that lifetime percentage.
	const STAR_FADE_OUT_LIFETIME_START = 0.6; // Fade out starts at that lifetime percentage.

	// Shooting-star trail appearance.
	const STAR_TRAIL_MIN_LENGTH = 90;
	const STAR_TRAIL_LENGTH_RANGE = 120;
	const STAR_TRAIL_GRADIENT_STOP = 0.4;
	const STAR_TRAIL_OPACITY_MULTIPLIER = 0.5;
	const STAR_LINE_WIDTH = 1.6;
	const STAR_HEAD_RADIUS = 1.6;

	// Color definitions.
	const STAR_RGB = '255, 255, 255';
	const STAR_TAIL_RGB = '200, 190, 255';

	let canvas: HTMLCanvasElement;

	type ShootingStar = {
		x: number;
		y: number;
		len: number;
		speed: number;
		opacity: number;
		life: number;
		maxLife: number;
	};

	type Twinkle = {
		x: number;
		y: number;
		radius: number;
		phase: number;
		speed: number;
	};

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let width = 0;
		let height = 0;
		let devicePixelRatio = Math.min(window.devicePixelRatio ?? 1, MAX_PIXEL_RATIO);
		let animFrameId = 0;
		let lastTime = performance.now();
		let spawnCharge = 0;

		const stars: ShootingStar[] = [];
		const twinkles: Twinkle[] = [];

		// Diagonal direction (down-left), normalized.
		const dirX = Math.cos(STAR_ANGLE_RADIANS);
		const dirY = Math.sin(STAR_ANGLE_RADIANS);

		// Checks for visitor's "Reduce motion" preference.
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		const resize = () => {
			// Adjust canvas size and device pixel ratio.
			const rect = canvas.getBoundingClientRect();
			width = rect.width;
			height = rect.height;
			devicePixelRatio = Math.min(window.devicePixelRatio ?? 1, MAX_PIXEL_RATIO);
			canvas.width = Math.floor(width * devicePixelRatio);
			canvas.height = Math.floor(height * devicePixelRatio);
			ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

			// Repopulate background twinkles based on size.
			twinkles.length = 0;
			const count = Math.floor((width * height) / TWINKLE_AREA_PER_PARTICLE);
			for (let i = 0; i < count; i++) {
				twinkles.push({
					x: Math.random() * width,
					y: Math.random() * height,
					radius: Math.random() * TWINKLE_RADIUS_RANGE + TWINKLE_MIN_RADIUS,
					phase: Math.random() * Math.PI * 2,
					speed: TWINKLE_MIN_PHASE_SPEED + Math.random() * TWINKLE_PHASE_SPEED_RANGE
				});
			}
		};

		const spawnStar = () => {
			// Spawn off the top or right edges so stars travel across the view.
			const fromTop = Math.random() < STAR_TOP_SPAWN_PROBABILITY;
			const x = fromTop
				? Math.random() * width * STAR_TOP_SPAWN_WIDTH_MULTIPLIER
				: width + Math.random() * STAR_RIGHT_SPAWN_OFFSET_RANGE;
			const y = fromTop
				? -STAR_TOP_SPAWN_OFFSET - Math.random() * STAR_TOP_SPAWN_OFFSET_RANGE
				: Math.random() * height * STAR_RIGHT_SPAWN_HEIGHT_MULTIPLIER;
			const speed = STAR_MIN_SPEED + Math.random() * STAR_SPEED_RANGE;
			const len = STAR_TRAIL_MIN_LENGTH + Math.random() * STAR_TRAIL_LENGTH_RANGE;
			const maxLife = STAR_MIN_LIFETIME_SECONDS + Math.random() * STAR_LIFETIME_RANGE_SECONDS;
			stars.push({
				x,
				y,
				len,
				speed,
				opacity: STAR_MIN_OPACITY + Math.random() * STAR_OPACITY_RANGE,
				life: 0,
				maxLife
			});
		};

		const update = (now: number) => {
			const dt = Math.min(MAX_DELTA_TIME_SECONDS, (now - lastTime) / MILLISECONDS_PER_SECOND);
			lastTime = now;

			ctx.clearRect(0, 0, width, height);

			// Background twinkles.
			for (const t of twinkles) {
				t.phase += dt * t.speed;
				const a = TWINKLE_MIN_OPACITY + (Math.sin(t.phase) * 0.5 + 0.5) * TWINKLE_OPACITY_RANGE;
				ctx.beginPath();
				ctx.fillStyle = `rgba(${STAR_RGB}, ${a.toFixed(ALPHA_PRECISION)})`;
				ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
				ctx.fill();
			}

			// Spawn shooting stars.
			if (!reducedMotion) {
				spawnCharge += dt * STAR_SPAWN_RATE_PER_SECOND;
				while (spawnCharge >= 1) {
					spawnStar();
					spawnCharge -= 1;
				}
			}

			// Update and draw shooting stars.
			for (let i = stars.length - 1; i >= 0; i--) {
				const s = stars[i];

				s.life += dt;
				s.x += dirX * s.speed * dt;
				s.y += dirY * s.speed * dt;

				const lifeRatio = s.life / s.maxLife;
				let fade: number;

				if (lifeRatio < STAR_FADE_IN_LIFETIME_END) {
					// Fade in.
					fade = lifeRatio / STAR_FADE_IN_LIFETIME_END;
				} else if (lifeRatio < STAR_FADE_OUT_LIFETIME_START) {
					// Hold peak brightness.
					fade = 1;
				} else {
					// Fade out.
					const fadeOutProgress =
						(lifeRatio - STAR_FADE_OUT_LIFETIME_START) / (1 - STAR_FADE_OUT_LIFETIME_START);
					fade = 1 - fadeOutProgress;
				}

				const alpha = Math.max(0, Math.min(1, fade)) * s.opacity;

				const tailX = s.x - dirX * s.len;
				const tailY = s.y - dirY * s.len;

				const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
				grad.addColorStop(0, `rgba(${STAR_RGB}, ${alpha.toFixed(ALPHA_PRECISION)})`);
				grad.addColorStop(
					STAR_TRAIL_GRADIENT_STOP,
					`rgba(${STAR_TAIL_RGB}, ${(alpha * STAR_TRAIL_OPACITY_MULTIPLIER).toFixed(ALPHA_PRECISION)})`
				);
				grad.addColorStop(1, `rgba(${STAR_RGB}, 0)`);

				ctx.strokeStyle = grad;
				ctx.lineWidth = STAR_LINE_WIDTH;
				ctx.lineCap = 'round';
				ctx.beginPath();
				ctx.moveTo(s.x, s.y);
				ctx.lineTo(tailX, tailY);
				ctx.stroke();

				// Bright head.
				ctx.beginPath();
				ctx.fillStyle = `rgba(${STAR_RGB}, ${alpha.toFixed(ALPHA_PRECISION)})`;
				ctx.arc(s.x, s.y, STAR_HEAD_RADIUS, 0, Math.PI * 2);
				ctx.fill();

				const offscreen = s.x < -s.len || s.y > height + s.len;
				if (s.life >= s.maxLife || offscreen) {
					stars.splice(i, 1);
				}
			}

			// Request the next animation update for next frame.
			animFrameId = requestAnimationFrame(update);
		};

		// Handle canvas resizing.
		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		// Run the first animation update method.
		animFrameId = requestAnimationFrame((t) => {
			lastTime = t;
			update(t);
		});

		// Cleanup on component unmount.
		return () => {
			cancelAnimationFrame(animFrameId);
			ro.disconnect();
		};
	});
</script>

<canvas
	bind:this={canvas}
	class="pointer-events-none absolute inset-0 h-full w-full"
	aria-hidden="true"
></canvas>
