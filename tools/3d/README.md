# NeoWell 3D Anatomical Production & Biomechanical Verification Pipeline (`tools/3d/`)

This directory defines the production pipeline for replacing/upgrading procedural WebGL muscle meshes with a **single CC0 1.0 Public Domain sculpted anatomical human rig (MakeHuman / MPFB2)** and **real human Motion Capture (BVH/GLB) clips** for all 880+ exercises without bloating the APK.

## 1. Zero-Copyright-Risk Asset Architecture
- **Base Human Mesh (`neowell_body_cc0.glb`, ~500 KB Draco):** Generated with [MakeHuman / MPFB2](http://www.makehumancommunity.org/) (CC0 1.0 Public Domain — zero royalties, zero attribution risk).
- **16 Named Muscle Material Slots:** `mat_chest`, `mat_back`, `mat_shoulders`, `mat_traps`, `mat_neck`, `mat_biceps`, `mat_triceps`, `mat_forearms`, `mat_abs`, `mat_lowerback`, `mat_glutes`, `mat_quads`, `mat_hamstrings`, `mat_adductors`, `mat_calves`, `mat_skin`.
- **Skeletal Animation Clips (`clips/<id>.bin`, ~2–4 KB each):** Retargeted from real human MoCap / certified trainer pose capture onto the single shared skeleton — total storage for 900 exercises is ~2.5–3.5 MB (delivered via Play Asset Delivery `on-demand` pack).

## 2. Running the Blender Headless Validator & Exporter
```bash
blender --background body_cc0.blend --python tools/3d/export_cc0_body.py -- --out www/3d/body.glb
```
The script enforces:
1. All 16 muscle material slots exist on the mesh.
2. Triangle budget (`<= 18,000` tris for 60 FPS on entry-level Android WebViews).
3. Anatomical joint ROM checks (elbow `0..155°`, knee `0..150°`, spine flexion `<= 45°`) and floor contact (`min_z >= -0.01 m`) on every animation frame.
4. Draco-compressed glTF 2.0 (`.glb`) export.
