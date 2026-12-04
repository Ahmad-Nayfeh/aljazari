extends RefCounted
# Determinism run shared by the headless script (det_run.gd) and the web export (?det=1).
const Sim := preload("res://sim.gd")
const TOTAL := 100000
const HASH_EVERY := 10000
const CHECKPOINTS := [1000, 2000, 5000, 10000, 100000]


static func run_once() -> Dictionary:
	var sim := Sim.new()
	var hashes := []
	var cps := []
	var t0 := Time.get_ticks_usec()
	for i in TOTAL:
		sim.step()
		var done: int = i + 1
		if done % HASH_EVERY == 0:
			hashes.append({"step": done, "hash": sim.state_hash()})
		if done in CHECKPOINTS:
			cps.append({"step": done, "hex": sim.state_hex()})
	return {"hashes": hashes, "checkpoints": cps, "ms": float(Time.get_ticks_usec() - t0) / 1000.0}


static func constants() -> Dictionary:
	var sim := Sim.new()
	var H := func(v: float) -> String: return Sim.f64_hex(v)
	return {
		"primary": {
			"G": H.call(Sim.G), "RHO": H.call(Sim.RHO), "CD": H.call(Sim.CD), "PI": H.call(Sim.PI_LIT),
			"A1": H.call(Sim.A1), "H1_0": H.call(Sim.H1_0), "D_OR": H.call(Sim.D_OR), "A2": H.call(Sim.A2),
			"MF": H.call(Sim.MF), "AF": H.call(Sim.AF), "HF": H.call(Sim.HF), "C_DAMP": H.call(Sim.C_DAMP),
			"LF": H.call(Sim.LF), "MC": H.call(Sim.MC), "LC": H.call(Sim.LC), "I_LEVER": H.call(Sim.I_LEVER),
			"TH_MAX": H.call(Sim.TH_MAX), "TH_MIN": H.call(Sim.TH_MIN), "Y0": H.call(Sim.Y0),
		},
		"derived": {
			"DT": H.call(sim.DT), "A_OR": H.call(sim.A_OR), "CD_A": H.call(sim.CD_A), "TWO_G": H.call(sim.TWO_G),
			"K_BUOY": H.call(sim.K_BUOY), "MF_G": H.call(sim.MF_G), "TAU_CW": H.call(sim.TAU_CW),
			"I_EFF": H.call(sim.I_EFF), "V1_0": H.call(sim.V1_0),
		},
	}


static func run_all(runs: int) -> Dictionary:
	var out := {"engine": Engine.get_version_info()["string"], "os": OS.get_name(), "constants": constants(), "runs": []}
	for r in runs:
		out["runs"].append(run_once())
	return out
