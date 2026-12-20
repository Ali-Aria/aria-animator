from pathlib import Path
import re
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import mix_sfx
import sfx_search


class PublicSkillTests(unittest.TestCase):
    def test_distribution_boundary(self):
        skill = (ROOT / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("name: aria-animator-v2", skill)
        self.assertIn("doubao-seed-tts-2-0", skill)
        for path in ("assets/aria-opening", "assets/presenter", "scripts/render_aria_presenter.py"):
            self.assertFalse((ROOT / path).exists())
        for path in [ROOT / "SKILL.md", *(ROOT / "references").glob("*.md")]:
            text = path.read_text(encoding="utf-8")
            self.assertNotRegex(text, r"(?i)newsfiltering|minimax|aria-live|aria-opening|doubao-seed-tts-3")
            for link in re.findall(r"\]\(([^)]+)\)", text):
                if "://" not in link:
                    self.assertTrue((path.parent / link.split("#")[0]).exists(), f"{path}: {link}")

    def test_audio_search_ignores_other_licenses(self):
        item = dict(title="click", url="audio", foreign_landing_url="page")
        with patch.object(sfx_search, "fetch", return_value={"results": [
                dict(item, license="cc0"), dict(item, license="by-nc")]}):
            self.assertEqual(len(list(sfx_search.openverse("click"))), 1)

    def test_effect_track_uses_frame_offsets_and_validates_bounds(self):
        event = dict(id="click", src="01-soft-click.wav", startFrame=3, durationInFrames=14,
                     anchorFrame=5, anchorOffsetFrames=2, gainDb=-6, source="catalog", license="CC0")
        plan = dict(enabled=True, fps=30, events=[event])
        public = ROOT / "assets/sound-effects"
        self.assertIn("adelay=4800S", " ".join(mix_sfx.build_mix(plan, public, 30)))
        with self.assertRaises(ValueError):
            mix_sfx.build_mix(plan, public, 16)
        plan["events"].append(event)
        with self.assertRaises(ValueError):
            mix_sfx.build_mix(plan, public, 30)
