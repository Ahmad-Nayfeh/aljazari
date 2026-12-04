shader_type canvas_item;
render_mode blend_mul, unshaded;
// Full-screen pass: paper grain + fibres + blotches + vignette, multiplied over the scene.

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void fragment() {
	vec2 uv = UV;
	float grain = hash21(floor(FRAGCOORD.xy * 0.5));
	float blotch = vnoise(uv * vec2(5.0, 11.0)) * 0.6 + vnoise(uv * vec2(19.0, 41.0)) * 0.4;
	float fibre = vnoise(vec2(uv.x * 420.0, uv.y * 14.0));
	vec2 q = (uv - 0.5) * vec2(1.0, 1.08);
	float vig = smoothstep(0.78, 0.30, length(q));
	float l = 1.0 - 0.07 * grain - 0.09 * blotch - 0.05 * fibre;
	l *= mix(0.72, 1.0, vig);
	vec3 tint = mix(vec3(0.93, 0.86, 0.74), vec3(1.0), vig);
	COLOR = vec4(tint * l, 1.0);
}
