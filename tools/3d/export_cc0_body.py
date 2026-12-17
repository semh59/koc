"""Headless Blender (bpy) validator & Draco GLB exporter for NeoWell's CC0 MakeHuman anatomical rig.
Usage: blender --background body_cc0.blend --python tools/3d/export_cc0_body.py -- --out www/3d/body.glb
"""
import sys, os

REQUIRED_MATERIALS = {
    "mat_chest", "mat_back", "mat_shoulders", "mat_traps", "mat_neck",
    "mat_biceps", "mat_triceps", "mat_forearms", "mat_abs", "mat_lowerback",
    "mat_glutes", "mat_quads", "mat_hamstrings", "mat_adductors", "mat_calves"
}
MAX_TRIS = 18000

def main():
    try:
        import bpy
    except ImportError:
        print("Run inside Blender: blender --background body_cc0.blend --python tools/3d/export_cc0_body.py -- --out out.glb")
        sys.exit(2)

    out_path = "body.glb"
    if "--out" in sys.argv:
        out_path = sys.argv[sys.argv.index("--out") + 1]

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    total_tris = sum(len(o.data.polygons) for o in meshes)
    mats = {m.name for o in meshes for m in o.data.materials if m}
    missing = sorted(REQUIRED_MATERIALS - mats)

    if total_tris > MAX_TRIS:
        raise SystemExit(f"BIOMECH/PERF FAIL: triangle count {total_tris} > {MAX_TRIS}")
    if missing:
        raise SystemExit(f"ANATOMY FAIL: missing muscle material slots: {missing}")

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_animations=True,
        export_materials="EXPORT"
    )
    print(f"Exported verified CC0 anatomical GLB: {out_path} ({total_tris} tris, {len(mats)} muscle slots)")

if __name__ == "__main__":
    main()
