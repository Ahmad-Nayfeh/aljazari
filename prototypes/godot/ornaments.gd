extends Node2D
# Static manuscript-style vector ornament. Drawn once (the canvas item's command list is cached).
# Every draw_* call below is counted as one "shape"; the total is printed at start-up.

const INK := Color("3a2414")
const RED := Color("7a2e1d")
const BLUE := Color("1f4e5f")
const GOLD := Color("c8963e")
const GREEN := Color("4f6b3a")

var size := Vector2(415, 923)
var shape_count := 0

func _star(c: Vector2, r_out: float, r_in: float, n: int, rot: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for i in n * 2:
		var r := r_out if i % 2 == 0 else r_in
		var a := rot + PI * float(i) / float(n)
		pts.append(c + Vector2(cos(a), sin(a)) * r)
	return pts

func _poly(pts: PackedVector2Array, col: Color) -> void:
	draw_colored_polygon(pts, col)
	shape_count += 1

func _outline(pts: PackedVector2Array, col: Color, w: float) -> void:
	var p := pts.duplicate()
	p.append(pts[0])
	draw_polyline(p, col, w, true)
	shape_count += 1

func _draw() -> void:
	shape_count = 0
	var w := size.x
	var h := size.y
	var m := 10.0
	# double frame (2)
	_outline(PackedVector2Array([Vector2(m, m), Vector2(w - m, m), Vector2(w - m, h - m), Vector2(m, h - m)]), INK, 1.6)
	_outline(PackedVector2Array([Vector2(m + 16, m + 16), Vector2(w - m - 16, m + 16), Vector2(w - m - 16, h - m - 16), Vector2(m + 16, h - m - 16)]), RED, 1.0)
	# top and bottom bands: 12 eight-point stars each, star + centre dot (48)
	for band in 2:
		var y := m + 8.0 if band == 0 else h - m - 8.0
		for i in 12:
			var x := m + 24.0 + (w - 2.0 * m - 48.0) * float(i) / 11.0
			_poly(_star(Vector2(x, y), 6.5, 3.0, 8, 0.0), BLUE if i % 2 == 0 else RED)
			draw_circle(Vector2(x, y), 1.6, GOLD, true, -1.0, true)
			shape_count += 1
	# side bands: 20 diamonds each side (40)
	for side in 2:
		var x := m + 8.0 if side == 0 else w - m - 8.0
		for i in 20:
			var y := m + 34.0 + (h - 2.0 * m - 68.0) * float(i) / 19.0
			var c := Vector2(x, y)
			_poly(PackedVector2Array([c + Vector2(0, -7), c + Vector2(4.5, 0), c + Vector2(0, 7), c + Vector2(-4.5, 0)]), GOLD if i % 2 == 0 else GREEN)
	# corners: three concentric quarter arcs each (12)
	var corners := [Vector2(m + 16, m + 16), Vector2(w - m - 16, m + 16), Vector2(w - m - 16, h - m - 16), Vector2(m + 16, h - m - 16)]
	for ci in 4:
		for k in 3:
			draw_arc(corners[ci], 10.0 + 7.0 * float(k), PI * 0.5 * float(ci), PI * 0.5 * float(ci + 1), 12, RED if k == 1 else INK, 1.0, true)
			shape_count += 1
	# arcade frieze under the ground line: 11 arches + 11 pendants (22)
	for i in 11:
		var cx := 52.0 + 31.0 * float(i)
		draw_arc(Vector2(cx, 868.0), 14.0, PI, TAU, 14, INK, 1.2, true)
		shape_count += 1
		_poly(_star(Vector2(cx, 874.0), 4.0, 1.8, 4, 0.0), RED)
	# title cartouche: two lines + two rosettes of 6 petals each + centres (2 + 12 + 2 = 16)
	draw_line(Vector2(70, 92), Vector2(w - 70, 92), INK, 1.2, true)
	draw_line(Vector2(90, 97), Vector2(w - 90, 97), RED, 0.8, true)
	shape_count += 2
	for side in 2:
		var c := Vector2(54.0 if side == 0 else w - 54.0, 94.0)
		for k in 6:
			var a := TAU * float(k) / 6.0
			draw_circle(c + Vector2(cos(a), sin(a)) * 5.0, 2.6, BLUE, true, -1.0, true)
			shape_count += 1
		draw_circle(c, 2.4, GOLD, true, -1.0, true)
		shape_count += 1
	# medallion bottom-right, behind the lever post: 8 kites + ring + star (10)
	var mc := Vector2(340, 700)
	for k in 8:
		var a := TAU * float(k) / 8.0
		var a2 := a + TAU / 16.0
		var a0 := a - TAU / 16.0
		_poly(PackedVector2Array([mc + Vector2(cos(a), sin(a)) * 12.0, mc + Vector2(cos(a2), sin(a2)) * 22.0, mc + Vector2(cos(a), sin(a)) * 34.0, mc + Vector2(cos(a0), sin(a0)) * 22.0]), Color(BLUE if k % 2 == 0 else GOLD, 0.55))
	draw_arc(mc, 38.0, 0.0, TAU, 48, INK, 1.2, true)
	shape_count += 1
	_poly(_star(mc, 11.0, 5.0, 8, PI / 8.0), RED)
	print("ORNAMENT_SHAPES ", shape_count)
