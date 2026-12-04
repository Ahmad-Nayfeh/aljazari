extends RefCounted
# Line-by-line port of ../web/SIM_SPEC.md (v1). One arithmetic operation per statement.
# GDScript float = IEEE-754 binary64. Only + - * / and sqrt() are used.
#
# Literals: Godot's own decimal parser is not documented as correctly rounded, so the
# primary constants are checked bit-for-bit against the spec by det_core.gd (constant hex).

const G := 9.81
const RHO := 1000.0
const CD := 0.61
const PI_LIT := 3.141592653589793
const A1 := 0.04
const H1_0 := 0.5
const D_OR := 0.006
const A2 := 0.02
const MF := 0.3
const AF := 0.008
const HF := 0.08
const C_DAMP := 2.0
const LF := 0.15
const MC := 0.1
const LC := 0.2
const I_LEVER := 0.004
const TH_MAX := 0.35
const TH_MIN := -0.35
const Y0 := 0.06
const STEP_OPEN := 120
const STEP_CLOSE := 2000
const STEP_REOPEN := 5000

# Derived constants (section 2) - computed at run time in _init, in the listed order.
var DT: float
var A_OR: float
var CD_A: float
var TWO_G: float
var K_BUOY: float
var MF_G: float
var TAU_CW: float
var I_EFF: float
var V1_0: float

var s := PackedFloat64Array([0.0, 0.0, 0.0, 0.0])
var prev := PackedFloat64Array([0.0, 0.0, 0.0, 0.0])
var step_index := 0
var last_dv := 0.0


func _init() -> void:
	DT = 1.0 / 120.0
	var c01: float = PI_LIT * D_OR
	var c02: float = c01 * D_OR
	A_OR = c02 / 4.0
	CD_A = CD * A_OR
	TWO_G = 2.0 * G
	var c03: float = RHO * G
	K_BUOY = c03 * AF
	MF_G = MF * G
	var c04: float = MC * G
	TAU_CW = c04 * LC
	var c05: float = MF * LF
	var c06: float = c05 * LF
	var c07: float = MC * LC
	var c08: float = c07 * LC
	var c09: float = I_LEVER + c06
	I_EFF = c09 + c08
	V1_0 = A1 * H1_0
	s[0] = V1_0
	s[1] = 0.0
	s[2] = TH_MIN
	s[3] = 0.0
	prev = s.duplicate()


static func valve_open(n: int) -> bool:
	if n < STEP_OPEN:
		return false
	elif n < STEP_CLOSE:
		return true
	elif n < STEP_REOPEN:
		return false
	else:
		return true


func step() -> void:
	var n: int = step_index
	prev[0] = s[0]
	prev[1] = s[1]
	prev[2] = s[2]
	prev[3] = s[3]
	var V1: float = s[0]
	var V2: float = s[1]
	var th: float = s[2]
	var om: float = s[3]

	# 1. levels at start of step
	var h1: float = V1 / A1
	var h2: float = V2 / A2

	# 2. orifice
	var dV: float = 0.0
	if valve_open(n) and h1 > 0.0:
		var t1: float = TWO_G * h1
		var t2: float = sqrt(t1)
		var q: float = CD_A * t2
		dV = q * DT
		if dV > V1:
			dV = V1

	# 3. float + lever
	var t3: float = LF * th
	var yf: float = Y0 + t3
	var sub: float = h2 - yf
	if sub < 0.0:
		sub = 0.0
	if sub > HF:
		sub = HF
	var vf: float = LF * om
	var fb: float = K_BUOY * sub
	var fd: float = C_DAMP * vf
	var t4: float = fb - MF_G
	var F: float = t4 - fd
	var t5: float = F * LF
	var tau: float = t5 + TAU_CW
	var alpha: float = tau / I_EFF
	var t6: float = alpha * DT
	var om1: float = om + t6
	var t7: float = om1 * DT
	var th1: float = th + t7
	if th1 > TH_MAX:
		th1 = TH_MAX
		if om1 > 0.0:
			om1 = 0.0
	if th1 < TH_MIN:
		th1 = TH_MIN
		if om1 < 0.0:
			om1 = 0.0

	# 4. commit
	s[0] = V1 - dV
	s[1] = V2 + dV
	s[2] = th1
	s[3] = om1
	last_dv = dV
	step_index = n + 1


# FNV-1a 64 over the 32 little-endian bytes of the state. GDScript int is signed 64-bit and
# its multiplication wraps modulo 2^64. The offset basis 0xcbf29ce484222325 is written as its
# signed two's-complement value.
func state_hash() -> String:
	var bytes := s.to_byte_array()
	var h: int = -3750763034362895579
	for b in bytes:
		h = h ^ b
		h = h * 0x100000001b3
	return "%08x%08x" % [(h >> 32) & 0xFFFFFFFF, h & 0xFFFFFFFF]


static func f64_hex(v: float) -> String:
	var b := PackedFloat64Array([v]).to_byte_array()
	var out := ""
	for i in 8:
		out += "%02x" % b[7 - i]
	return out


func state_hex() -> Array:
	return [f64_hex(s[0]), f64_hex(s[1]), f64_hex(s[2]), f64_hex(s[3])]


# ---- render-side helpers (never written back into the state) ----
func _ip(i: int, a: float) -> float:
	return prev[i] + (s[i] - prev[i]) * a

func h1(a: float = 1.0) -> float:
	return _ip(0, a) / A1

func h2(a: float = 1.0) -> float:
	return _ip(1, a) / A2

func theta(a: float = 1.0) -> float:
	return _ip(2, a)

func flowing() -> bool:
	return last_dv > 0.0
