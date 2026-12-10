#!/usr/bin/env python3
"""
Generic OpenAI GPT-image Asset Generator for Handcraft 3D Studio.
Shares the exact same JSON job manifest format as scripts/generate_assets_nb3.py so
projects can switch seamlessly between Nano Banana 3 and GPT-image.

Supports:
  - Text-to-image via /v1/images/generations (gpt-image-1 / gpt-image-1.5)
  - Native transparent PNG backgrounds (`transparent: true` -> background="transparent")
  - Aspect ratio mapping (1:1 -> 1024x1024, 16:9 / 4:1 -> 1536x1024, 9:16 / 3:4 -> 1024x1536)
  - Optional reference-image editing via /v1/images/edits when `refs` is specified
  - Automatic assets/manifest.json refresh

Usage:
  python scripts/generate_assets_gpt_image.py --jobs ./jobs.json --out-dir ./assets
  python scripts/generate_assets_gpt_image.py --jobs ./jobs.json --out-dir ./assets --model gpt-image-1 --quality high
"""
import argparse
import base64
import json
import mimetypes
import os
import ssl
import sys
import time
import urllib.request
import uuid
from pathlib import Path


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


def map_size(aspect: str) -> str:
    a = (aspect or "1:1").strip()
    if a in ("16:9", "4:1", "3:2", "2:1"):
        return "1536x1024"
    if a in ("9:16", "3:4", "2:3", "1:2"):
        return "1024x1536"
    return "1024x1024"


def call_gpt_image_gen(
    api_key: str,
    base_url: str,
    model: str,
    prompt: str,
    *,
    size: str = "1024x1024",
    quality: str = "high",
    transparent: bool = False,
    retries: int = 4,
) -> bytes:
    url = f"{base_url.rstrip('/')}/images/generations"
    ctx = make_ssl_context()
    payload = {
        "model": model,
        "prompt": prompt,
        "size": size,
        "quality": quality,
        "output_format": "png",
    }
    if transparent:
        payload["background"] = "transparent"

    last_err = None
    for attempt in range(retries):
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
        )
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=150) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            b64 = data["data"][0]["b64_json"]
            return base64.b64decode(b64)
        except Exception as e:
            last_err = e
            wait = 3 * (attempt + 1)
            print(f"  [retry {attempt + 1}/{retries}] {e} (wait {wait}s)", file=sys.stderr)
            time.sleep(wait)
    raise RuntimeError(f"GPT-image generation failed after {retries} retries: {last_err}")


def call_gpt_image_edit(
    api_key: str,
    base_url: str,
    model: str,
    prompt: str,
    ref_images: list[Path],
    *,
    size: str = "1024x1024",
    quality: str = "high",
    transparent: bool = False,
    retries: int = 4,
) -> bytes:
    url = f"{base_url.rstrip('/')}/images/edits"
    ctx = make_ssl_context()
    boundary = f"----Handcraft3DBoundary{uuid.uuid4().hex}"

    fields = [
        ("model", model),
        ("prompt", prompt),
        ("size", size),
        ("quality", quality),
        ("output_format", "png"),
    ]
    if transparent:
        fields.append(("background", "transparent"))

    body = bytearray()
    for k, v in fields:
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(f'Content-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8"))

    field_name = "image[]" if len(ref_images) > 1 else "image"
    for ref in ref_images:
        mime = mimetypes.guess_type(ref.name)[0] or "image/png"
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(
            f'Content-Disposition: form-data; name="{field_name}"; filename="{ref.name}"\r\n'
            f"Content-Type: {mime}\r\n\r\n".encode("utf-8")
        )
        body.extend(ref.read_bytes())
        body.extend(b"\r\n")
    body.extend(f"--{boundary}--\r\n".encode("utf-8"))
    body_bytes = bytes(body)

    last_err = None
    for attempt in range(retries):
        req = urllib.request.Request(
            url,
            data=body_bytes,
            headers={
                "Content-Type": f"multipart/form-data; boundary={boundary}",
                "Authorization": f"Bearer {api_key}",
            },
        )
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=150) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            b64 = data["data"][0]["b64_json"]
            return base64.b64decode(b64)
        except Exception as e:
            last_err = e
            wait = 3 * (attempt + 1)
            print(f"  [retry {attempt + 1}/{retries}] {e} (wait {wait}s)", file=sys.stderr)
            time.sleep(wait)
    raise RuntimeError(f"GPT-image edit failed after {retries} retries: {last_err}")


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
    parser = argparse.ArgumentParser(description="Batch-generate assets using OpenAI GPT-image")
    parser.add_argument("--jobs", required=True, help="Path to JSON jobs list (same schema as generate_assets_nb3.py)")
    parser.add_argument("--out-dir", default="./assets", help="Target assets directory")
    parser.add_argument("--model", default=os.environ.get("OPENAI_IMAGE_MODEL", "gpt-image-1"), help="OpenAI image model")
    parser.add_argument("--quality", default="high", choices=["low", "medium", "high"], help="Output quality")
    parser.add_argument("--only", nargs="*", help="Optional subset of job ids to run")
    parser.add_argument("--force", action="store_true", help="Overwrite existing files")
    args = parser.parse_args()

    jobs_path = Path(args.jobs).resolve()
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    load_env(jobs_path.parent)
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        sys.exit("Error: OPENAI_API_KEY not found in environment or .env")
    base_url = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1")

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

        size = map_size(job.get("aspect", "1:1"))
        transparent = bool(job.get("transparent", False))
        print(f"[gen] {jid} ({args.model} {size} transparent={transparent}) -> {job['out']}")
        if refs:
            raw = call_gpt_image_edit(
                api_key, base_url, args.model, job["prompt"], refs,
                size=size, quality=args.quality, transparent=transparent,
            )
        else:
            raw = call_gpt_image_gen(
                api_key, base_url, args.model, job["prompt"],
                size=size, quality=args.quality, transparent=transparent,
            )
        target.write_bytes(raw)
        print(f"  saved {len(raw):,} bytes")

    sync_manifest(out_dir)


if __name__ == "__main__":
    main()
