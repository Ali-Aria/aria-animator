"""Render an independent, peak-limited 48 kHz stereo track from frame events."""
import argparse
import json
import math
from pathlib import Path
import subprocess


def build_mix(plan, public, frames):
    fps = plan["fps"]
    if not math.isfinite(fps) or fps <= 0 or frames <= 0:
        raise ValueError("Invalid fps or frame count")
    if not plan["enabled"] or not plan["events"]:
        raise ValueError("No active effects")
    samples = round(frames * 48000 / fps)
    inputs, graph, ids = [], [], set()
    for i, event in enumerate(plan["events"]):
        key = event["id"]
        start, length = event["startFrame"], event["durationInFrames"]
        gain = event["gainDb"]
        if not key or key in ids or not event.get("source") or not event.get("license"):
            raise ValueError(f"Duplicate id or missing provenance: {key}")
        ids.add(key)
        if (type(start) is not int or type(length) is not int or start < 0 or length < 1
                or start + length > frames or not math.isfinite(gain)
                or event["anchorFrame"] - event["anchorOffsetFrames"] != start):
            raise ValueError(f"Invalid timing or gain: {key}")
        path = (public / event["src"]).resolve()
        if not path.is_relative_to(public.resolve()) or not path.is_file():
            raise ValueError(f"Missing or external effect: {key}")
        inputs.extend(["-i", str(path)])
        delay = round(start * 48000 / fps)
        size = round((start + length) * 48000 / fps) - delay
        graph.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,"
                     f"atrim=end_sample={size},asetpts=PTS-STARTPTS,"
                     f"volume={gain}dB,adelay={delay}S:all=1[a{i}]")
    labels = "".join(f"[a{i}]" for i in range(len(ids)))
    graph.append(f"{labels}amix=inputs={len(ids)}:normalize=0,apad,"
                 f"alimiter=limit=0.235:level=0:latency=1,atrim=end_sample={samples}[mix]")
    return ["ffmpeg", "-nostdin", "-n", "-v", "error", *inputs, "-filter_complex",
            ";".join(graph), "-map", "[mix]", "-c:a", "pcm_s16le"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", type=Path, default=Path.cwd())
    parser.add_argument("--frames", type=int, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    plan = json.loads((args.project / "src/data/audio-events.json").read_text(encoding="utf-8-sig"))
    cmd = build_mix(plan, args.project / "public", args.frames)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([*cmd, str(args.output)], check=True)
