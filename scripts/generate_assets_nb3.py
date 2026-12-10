#!/usr/bin/env python3
"""
Generic Nano Banana 3 (gemini-nano-banana-3) Asset Generator for Handcraft 3D Studio (lowpoly style).
Reads a project-local JSON job manifest and generates:
  - 1:1 pixel-aligned PBR textures (albedo -> OpenGL normal -> roughness via image-to-image reference)
  - 4:1 architectural Trim Sheets
  - Native RGBA transparent decals, UI emblems, drifting cloud layers & 2K metallic cinema title cards
  - 2K 16:9 storybook day/night sky plates
Also automatically refreshes assets/manifest.json after generation.

Usage:
  python scripts/generate_assets_nb3.py --jobs ./nb3_jobs.json --out-dir ./assets
  python scripts/generate_assets_nb3.py --jobs ./nb3_jobs.json --out-dir ./assets --only title_card
"""
import argparse
import base64
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

MODEL = "gemini-nano-banana-3"
ENDPOINT = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"


def load_env(project_dir: Path):
    for candidate in [project_dir / ".env", Path.cwd() / ".env"]:
        if candidate.exists():
            for line in candidate.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def make_ssl_context():
    for ca in ["/etc/ssl/cert.pem", "/etc/ssl/certs/ca-certificates.crt"]:
        if os.path.exists(ca):
            return ssl.create_default_context(cafile=ca)
    return ssl.create_default_context()


def call_nb3(
    api_key: str,
    prompt: str,
    *,
    aspect_ratio: str = "1:1",
    image_size: str = "1K",
    transparent: bool = False,
    thinking_level: str = "HIGH",
    ref_images: list[Path] | None = None,
    retries: int = 4,
) -> bytes:
    parts: list[dict] = []
    for ref in ref_images or []:
        mime = "image/png" if ref.suffix.lower() == ".png" else "image/jpeg"
        parts.append({
            "inlineData": {
                "mimeType": mime,
                "data": base64.b64encode(ref.read_bytes()).decode("ascii"),
            }
        })
    parts.append({"text": prompt})

    ctx = make_ssl_context()
    url = f"{ENDPOINT}?key={api_key}"

    last_err = None
    for attempt in range(retries):
        lvl = thinking_level if attempt < 2 else ("MEDIUM" if thinking_level == "HIGH" else thinking_level)
        image_cfg = {"aspectRatio": aspect_ratio, "imageSize": image_size}
        if transparent:
            image_cfg["background"] = "TRANSPARENT"

        payload = {
            "contents": [{"parts": parts}],
            "generationConfig": {
                "responseModalities": ["IMAGE"],
                "thinkingConfig": {"thinkingLevel": lvl},
                "imageConfig": image_cfg,
            },
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=120) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            cand_parts = data["candidates"][0]["content"]["parts"]
            img_b64 = next(p["inlineData"]["data"] for p in cand_parts if "inlineData" in p)
            return base64.b64decode(img_b64)
        except Exception as e:
            last_err = e
            wait = 3 * (attempt + 1)
            print(f"  [retry {attempt + 1}/{retries}] {e} (wait {wait}s)", file=sys.stderr)
            time.sleep(wait)
    raise RuntimeError(f"Nano Banana 3 failed after {retries} retries: {last_err}")


def sync_manifest(out_dir: Path):
    exts = {".png", ".jpg", ".jpeg", ".webp", ".svg"}
    files = sorted(
        str(p.relative_to(out_dir)).replace("\\", "/")
        for p in out_dir.rglob("*")
        if p.is_file() and p.suffix.lower() in exts and p.name != "manifest.json"
    )
    manifest = out_dir / "manifest.json"
    manifest.write_text(json.dumps({"files": files}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Updated {manifest} ({len(files)} assets)")


def main():
    parser = argparse.ArgumentParser(description="Batch-generate low-poly diorama assets using Gemini Nano Banana 3")
    parser.add_argument("--jobs", required=True, help="Path to JSON jobs list")
    parser.add_argument("--out-dir", default="./assets", help="Target assets directory")
    parser.add_argument("--only", nargs="*", help="Optional subset of job ids to run")
    parser.add_argument("--force", action="store_true", help="Overwrite existing files")
    args = parser.parse_args()

    jobs_path = Path(args.jobs).resolve()
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    load_env(jobs_path.parent)
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        sys.exit("Error: GEMINI_API_KEY not found in environment or .env")

    jobs = json.loads(jobs_path.read_text(encoding="utf-8"))
    only_set = set(args.only) if args.only else None

    for job in jobs:
        jid = job["id"]
        if only_set and jid not in only_set:
            continue
        target = out_dir / job["out"]
        if target.exists() and not args.force:
            print(f"[skip] {jid} -> {target}")
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        refs = [out_dir / r for r in job.get("refs", [])]
        for r in refs:
            if not r.exists():
                raise FileNotFoundError(f"Job '{jid}' missing reference image: {r}")

        print(f"[gen] {jid} ({job.get('aspect', '1:1')} {job.get('size', '1K')}) -> {job['out']}")
        raw = call_nb3(
            api_key,
            job["prompt"],
            aspect_ratio=job.get("aspect", "1:1"),
            image_size=job.get("size", "1K"),
            transparent=bool(job.get("transparent", False)),
            thinking_level=job.get("thinking", "HIGH"),
            ref_images=refs,
        )
        target.write_bytes(raw)
        print(f"  saved {len(raw):,} bytes")

    sync_manifest(out_dir)


if __name__ == "__main__":
    main()
