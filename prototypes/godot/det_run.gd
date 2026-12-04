extends SceneTree
# Headless determinism run:  godot --headless --path . --script res://det_run.gd
func _init() -> void:
	var Core := load("res://det_core.gd")
	var res: Dictionary = Core.run_all(3)
	print("DET_JSON " + JSON.stringify(res))
	quit(0)
