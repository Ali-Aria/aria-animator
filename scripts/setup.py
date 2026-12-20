"""Initialize shared settings and install project-local Source Han Sans SC fonts."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import sys

from shared_config import config_path, initialize, public_status, save_workspace, shared_override, shared_root, workspace_root, SKILL_ROOT

FONT_TAG = "2.005"
FONT_DIR = SKILL_ROOT / "assets/fonts/source-han-sans"


def copy_checked(pairs):
    for src, dst in pairs:
        if not src.is_file() or (dst.exists() and dst.read_bytes() != src.read_bytes()):
            raise ValueError(f"来源缺失或校验不符，已保留原文件：{src} -> {dst}")
    for src, dst in pairs:
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists():
            with dst.open("xb") as output:
                output.write(src.read_bytes())


def font_pairs(source, target):
    manifest = json.loads((FONT_DIR / "source.json").read_text(encoding="utf-8"))
    expected = {f["file"]: f["sha256"] for f in manifest["fonts"]}
    expected["OFL.txt"] = manifest["licenseSha256"]
    expected["source.json"] = hashlib.sha256((FONT_DIR / "source.json").read_bytes()).hexdigest()
    for name, digest in expected.items():
        if hashlib.sha256((source / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"字体来源校验不符：{source / name}")
    return [(source / n, target / n) for n in expected]


def install_fonts(root):
    folder = root / "fonts/source-han-sans"
    copy_checked(font_pairs(FONT_DIR, folder))
    return folder


def copy_fonts_to_project(root, project):
    target = project / "public/fonts/source-han-sans"
    pairs = font_pairs(root / "fonts/source-han-sans", target)
    pairs.append((SKILL_ROOT / "assets/SourceHanFont.tsx", project / "src/SourceHanFont.tsx"))
    copy_checked(pairs)
    return str(target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workspace-root", type=Path, help="Remember the chosen video save directory; shared library lives in _shared")
    parser.add_argument("--shared-root", type=Path)
    parser.add_argument("--install-fonts", action="store_true")
    parser.add_argument("--project", type=Path, help="Copy installed fonts and loader into this project")
    args = parser.parse_args()
    if args.workspace_root:
        workspace = args.workspace_root.expanduser().resolve()
        root = workspace / "_shared"
        if args.shared_root:
            raise ValueError("--workspace-root 与 --shared-root 不能同时使用。")
        override = shared_override()
        if override and Path(override).expanduser().resolve() != root:
            raise ValueError("共享库环境变量（ARIA_ANIMATOR_SHARED 或旧版 MOTION_EXPLAINER_SHARED）与所选目录的 _shared 不一致，请先调整或清除该环境变量。")
    else:
        root = shared_root(args.shared_root)
        if not (args.shared_root or shared_override() or workspace_root() or config_path(root).is_file()):
            raise ValueError("请先选择成品保存目录，再运行 setup.py --workspace-root \"<用户选择的目录>\" --install-fonts；共享库将保存在该目录的 _shared 中。")
    created = initialize(root)
    if args.workspace_root:
        save_workspace(workspace)
    status = public_status(root)
    status["created_empty_tts_config"] = created
    status["purpose"] = {"skill": "制作规则、脚本和可复用镜头", "shared_library": "跨项目保存个人配音配置、发音规则和字体；更新 Skill 时保留"}
    # Print paths even when a subsequent font check fails.
    print(json.dumps(status, ensure_ascii=False, indent=2), flush=True)
    if args.install_fonts:
        print(json.dumps({"font_installed_at": str(install_fonts(root)), "release": FONT_TAG}, ensure_ascii=False))
    if args.project:
        print(json.dumps({"project_fonts": copy_fonts_to_project(root, args.project.expanduser().resolve()),
                          "next_step": "在 composition 根部使用 src/SourceHanFont.tsx 的 SourceHanFont 包裹内容。"}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"初始化失败：{exc}", file=sys.stderr)
        sys.exit(1)
