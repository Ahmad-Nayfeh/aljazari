extends Control
# Prototype 2 scene: two tanks, orifice stream, float, lever, counterweight, Arabic labels.
# The simulation lives in sim.gd; nothing in this file feeds back into the sim state.

const Sim := preload("res://sim.gd")
const Ornaments := preload("res://ornaments.gd")
const FONT: FontFile = preload("res://fonts/Amiri-Regular.ttf")

const PAPER := Color("e3cfa8")
const INK := Color("3a2414")
const RED := Color("7a2e1d")
const BLUE := Color("1f4e5f")
const GOLD := Color("c8963e")
const WATER := Color(0.16, 0.42, 0.52, 0.82)
const WATER_LINE := Color("12333f")
const AR_DIGITS := ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"]

# Schematic mapping from metres to pixels (visual only).
const A_LEFT := 40.0
const A_RIGHT := 150.0
const A_BASE := 400.0
const A_PX_PER_M := 450.0
const B_LEFT := 165.0
const B_RIGHT := 280.0
const B_BASE := 800.0
const B_TOP := 470.0
const B_PX_PER_M := 300.0
const FLOAT_X := 235.0
const ARM_PX_PER_M := 300.0  # = B_PX_PER_M so the rod stays vertical-ish
const PIVOT := Vector2(280.0, 440.0)

var sim: Sim
var machine: Node2D
var readout: Label
var last_readout := ""
var t_vis := 0.0
var on_web := false
var frame_no := 0
var sim_usec_this_frame := 0
var st_delta := PackedFloat32Array()
var st_process := PackedFloat32Array()
var st_physics := PackedFloat32Array()
var st_sim := PackedFloat32Array()
var st_setup := PackedFloat32Array()
var st_script := PackedFloat32Array()
var script_usec_this_frame := 0
var recording := false
var poll_acc := 0.0


func ar_num(v: float, decimals: int) -> String:
	var s := String.num(v, decimals)
	if decimals > 0 and not s.contains("."):
		s += "." + "0".repeat(decimals)
	var out := ""
	for ch in s:
		if ch == ".":
			out += "٫"
		elif ch == "-":
			out += "−"
		else:
			out += AR_DIGITS[int(ch)]
	return out


func _make_label(text: String, size: int, col: Color) -> Label:
	var l := Label.new()
	var ls := LabelSettings.new()
	ls.font = FONT
	ls.font_size = size
	ls.font_color = col
	l.label_settings = ls
	l.text = text
	l.language = "ar"
	l.layout_direction = Control.LAYOUT_DIRECTION_RTL
	l.text_direction = Control.TEXT_DIRECTION_RTL
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT  # in RTL, "left" alignment is the start = right edge
	add_child(l)
	return l


func _ready() -> void:
	on_web = OS.has_feature("web")
	sim = Sim.new()

	var orn := Ornaments.new()
	add_child(orn)

	machine = Node2D.new()
	add_child(machine)
	machine.draw.connect(_draw_machine)

	var title := _make_label("الجزري — نموذج أولي", 30, INK)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE)
	title.offset_top = 34.0
	title.offset_bottom = 88.0

	var tank_label := _make_label("خزّان الماء", 26, RED)
	tank_label.position = Vector2(214, 128)
	tank_label.size = Vector2(170, 46)
	readout = _make_label("", 22, INK)
	readout.position = Vector2(184, 174)
	readout.size = Vector2(200, 40)
	var cyl := _make_label("الأسطوانة العائمة", 17, BLUE)
	cyl.position = Vector2(286, 772)
	cyl.size = Vector2(104, 32)
	var lev := _make_label("الرافعة والثِّقل", 17, BLUE)
	lev.position = Vector2(262, 372)
	lev.size = Vector2(124, 32)

	# Full-screen paper grain / vignette pass, multiplied over everything.
	var layer := CanvasLayer.new()
	layer.layer = 10
	add_child(layer)
	var overlay := ColorRect.new()
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://paper.gdshader")
	overlay.material = mat
	layer.add_child(overlay)

	_update_readout()
	if on_web:
		_web_boot()


func _web_boot() -> void:
	var q := str(JavaScriptBridge.eval("location.search", true))
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	# First frame has been rendered and _physics_process has stepped the sim at least once.
	JavaScriptBridge.eval("performance.mark('first-interactive-frame'); window.__firstFrame = performance.now(); window.__firstFrameStep = %d; console.log('FIRST_FRAME ' + window.__firstFrame + ' step=%d');" % [sim.step_index, sim.step_index], true)
	recording = true
	if q.contains("det=1"):
		await get_tree().create_timer(0.5).timeout
		var DetRun := load("res://det_core.gd")
		var res: Dictionary = DetRun.run_all(3)
		JavaScriptBridge.eval("window.__det = %s; console.log('DET_DONE');" % JSON.stringify(res), true)


func _physics_process(_delta: float) -> void:
	var t0 := Time.get_ticks_usec()
	sim.step()
	sim_usec_this_frame += Time.get_ticks_usec() - t0


func _process(delta: float) -> void:
	var tp0 := Time.get_ticks_usec()
	t_vis += delta
	frame_no += 1
	_update_readout()
	machine.queue_redraw()
	if recording:
		# sim + _process + previous frame's _draw_machine (GDScript time only)
		st_script.append(float(script_usec_this_frame + sim_usec_this_frame + int(Time.get_ticks_usec() - tp0)) / 1000.0)
		script_usec_this_frame = 0
		st_delta.append(delta * 1000.0)
		st_process.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
		st_physics.append(Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000.0)
		st_sim.append(float(sim_usec_this_frame) / 1000.0)
		st_setup.append(RenderingServer.get_frame_setup_time_cpu())
		poll_acc += delta
		if on_web and poll_acc > 1.0:
			poll_acc = 0.0
			if int(JavaScriptBridge.eval("window.__dumpReq ? 1 : 0", true)) == 1:
				var d := {
					"delta_ms": Array(st_delta), "process_ms": Array(st_process), "physics_ms": Array(st_physics),
					"sim_ms": Array(st_sim), "script_ms": Array(st_script), "setup_ms": Array(st_setup), "sim_step": sim.step_index,
					"draw_calls": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
					"objects": Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME),
					"video_adapter": RenderingServer.get_video_adapter_name(),
					"video_vendor": RenderingServer.get_video_adapter_vendor(),
					"api_version": RenderingServer.get_video_adapter_api_version(),
					"window_size": [DisplayServer.window_get_size().x, DisplayServer.window_get_size().y],
				}
				JavaScriptBridge.eval("window.__dumpReq = false; window.__godotStats = %s;" % JSON.stringify(d), true)
	sim_usec_this_frame = 0


func _update_readout() -> void:
	var s := "المنسوب: " + ar_num(sim.h1() * 100.0, 1) + " سم"
	if s != last_readout:
		last_readout = s
		readout.text = s


func _surface(x0: float, x1: float, y: float, amp: float, n: int) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / float(n)
		var x := lerpf(x0, x1, u)
		var wv := sin(u * 9.0 + t_vis * 3.1) + 0.6 * sin(u * 17.0 - t_vis * 4.7) + 0.35 * sin(u * 31.0 + t_vis * 7.3)
		pts.append(Vector2(x, y + amp * wv))
	return pts


func _water(x0: float, x1: float, base_y: float, level_px: float, amp: float) -> void:
	if level_px < 1.5:
		return
	var top := base_y - level_px
	var pts := _surface(x0, x1, top, minf(amp, level_px * 0.3), 24)
	var line := pts.duplicate()
	pts.append(Vector2(x1, base_y))
	pts.append(Vector2(x0, base_y))
	machine.draw_colored_polygon(pts, WATER)
	machine.draw_polyline(line, WATER_LINE, 1.4, true)


func _draw_machine() -> void:
	var td0 := Time.get_ticks_usec()
	var m := machine
	var a := Engine.get_physics_interpolation_fraction()
	var h1 := sim.h1(a)
	var h2 := sim.h2(a)
	var th := sim.theta(a)
	var flowing := sim.flowing()
	# ground
	m.draw_line(Vector2(30, 822), Vector2(385, 822), INK, 2.0, true)
	# tank A stand
	m.draw_rect(Rect2(A_LEFT + 8, A_BASE + 6, 10, 822 - A_BASE - 6), Color(INK, 0.85))
	m.draw_rect(Rect2(A_RIGHT - 30, A_BASE + 6, 10, 822 - A_BASE - 6), Color(INK, 0.85))
	m.draw_line(Vector2(A_LEFT + 13, 600), Vector2(A_RIGHT - 25, 600), INK, 3.0, true)
	# water in A and B
	_water(A_LEFT + 3, A_RIGHT - 3, A_BASE - 3, h1 * A_PX_PER_M, 1.2 if flowing else 0.5)
	var b_level := minf(h2 * B_PX_PER_M, B_BASE - B_TOP - 4.0)
	_water(B_LEFT + 3, B_RIGHT - 3, B_BASE - 3, b_level, 2.4 if flowing else 0.7)
	# tank walls
	m.draw_polyline(PackedVector2Array([Vector2(A_LEFT, A_BASE - 290), Vector2(A_LEFT, A_BASE), Vector2(A_RIGHT, A_BASE), Vector2(A_RIGHT, A_BASE - 290)]), INK, 3.0, true)
	m.draw_polyline(PackedVector2Array([Vector2(B_LEFT, B_TOP), Vector2(B_LEFT, B_BASE), Vector2(B_RIGHT, B_BASE), Vector2(B_RIGHT, B_TOP)]), INK, 3.0, true)
	m.draw_rect(Rect2(B_LEFT - 6, B_BASE, B_RIGHT - B_LEFT + 12, 22), Color(INK, 0.85))
	# graduations on A every 10 cm
	for k in 6:
		var gy := A_BASE - float(k) * 0.1 * A_PX_PER_M
		m.draw_line(Vector2(A_LEFT - 8, gy), Vector2(A_LEFT, gy), INK, 1.2, true)
	# spout + plug
	var spout := Vector2(A_RIGHT + 30, A_BASE - 9)
	m.draw_line(Vector2(A_RIGHT, A_BASE - 9), spout, INK, 7.0, true)
	m.draw_line(Vector2(A_RIGHT, A_BASE - 9), spout, GOLD, 3.5, true)
	if not flowing:
		m.draw_circle(spout + Vector2(3, 0), 5.0, RED, true, -1.0, true)
	else:
		# falling stream: parabola-ish strip from the spout to B's surface
		var end_y := B_BASE - 3 - b_level
		var pts := PackedVector2Array()
		for i in 15:
			var u := float(i) / 14.0
			var wob := 1.3 * sin(u * 14.0 - t_vis * 11.0) * u
			pts.append(Vector2(spout.x + 4.0 + 14.0 * sqrt(u) + wob, lerpf(spout.y, end_y, u)))
		m.draw_polyline(pts, WATER, 4.5, true)
		m.draw_polyline(pts, Color(0.75, 0.9, 0.95, 0.6), 1.2, true)
		for k in 3:
			var ang := t_vis * 9.0 + float(k) * 2.1
			m.draw_circle(Vector2(pts[14].x + 7.0 * cos(ang), end_y - 2.0 - 3.0 * absf(sin(ang * 1.3))), 1.6, WATER, true, -1.0, true)
	# lever bracket on the rim of B
	m.draw_line(Vector2(PIVOT.x, B_TOP + 30.0), PIVOT, INK, 5.0, true)
	# lever: float side to the left (arm LF), counterweight to the right (arm LC). theta > 0 = float end up.
	var lf := Sim.LF * ARM_PX_PER_M
	var lc := Sim.LC * ARM_PX_PER_M
	var dir := Vector2(cos(th), sin(th))
	var p_f := PIVOT - dir * lf
	var p_c := PIVOT + dir * lc
	m.draw_line(p_f, p_c, INK, 6.0, true)
	m.draw_line(p_f, p_c, GOLD, 2.5, true)
	m.draw_circle(PIVOT, 6.0, RED, true, -1.0, true)
	m.draw_circle(PIVOT, 2.2, GOLD, true, -1.0, true)
	# counterweight
	m.draw_line(p_c, p_c + Vector2(0, 18), INK, 1.6, true)
	m.draw_colored_polygon(PackedVector2Array([p_c + Vector2(-8, 18), p_c + Vector2(8, 18), p_c + Vector2(12, 42), p_c + Vector2(-12, 42)]), RED)
	# float (bottom at yf = Y0 + LF*theta above the floor of B) and its rod
	var yf := Sim.Y0 + Sim.LF * th
	var f_bot := B_BASE - 3.0 - yf * B_PX_PER_M
	var f_h := Sim.HF * B_PX_PER_M
	m.draw_line(p_f, Vector2(FLOAT_X, f_bot - f_h), INK, 2.0, true)
	m.draw_rect(Rect2(FLOAT_X - 20, f_bot - f_h, 40, f_h), GOLD)
	m.draw_rect(Rect2(FLOAT_X - 20, f_bot - f_h, 40, f_h), INK, false, 1.6, true)
	m.draw_line(Vector2(FLOAT_X - 20, f_bot - f_h * 0.5), Vector2(FLOAT_X + 20, f_bot - f_h * 0.5), INK, 1.0, true)
	script_usec_this_frame += Time.get_ticks_usec() - td0
