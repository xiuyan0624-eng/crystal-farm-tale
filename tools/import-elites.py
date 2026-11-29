#!/usr/bin/env python3
"""把 /tmp/artgen-elite 下生成的精英立绘导入为 monster_<id>.png。"""
import importlib.util
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEN = Path('/tmp/artgen-elite')

spec = importlib.util.spec_from_file_location('import_art', ROOT / 'tools' / 'import-art.py')
mod = importlib.util.module_from_spec(spec)
mod.DRY_RUN = False
spec.loader.exec_module(mod)

IDS = ['slime_elite', 'boar_elite', 'wolf_elite', 'turtle_elite', 'golem_elite', 'dragon_elite']
src_dir = ROOT / 'incoming-art' / 'elites'
src_dir.mkdir(parents=True, exist_ok=True)

for eid in IDS:
    d = GEN / eid
    pngs = sorted([p for p in d.rglob('*.png') if 'assets' not in p.parts], key=lambda p: p.stat().st_size, reverse=True)
    if not pngs:
        print(f'  ✗ {eid}: 还没有生成图')
        continue
    shutil.copyfile(pngs[0], src_dir / f'{eid}.png')
    mod.process(eid, f'monster_{eid}', 900, 900, False, 0.02, src_dir, pale=True)
