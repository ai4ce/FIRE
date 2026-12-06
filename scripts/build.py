"""Package the public website without including documentation or research files."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist"
ALLOWED_ASSETS = {".css", ".js", ".jpg", ".png", ".svg", ".mp4", ".woff2", ".txt", ".md"}

assets = sorted((ROOT / "assets").rglob("*"))
for path in assets:
    if path.is_symlink():
        raise SystemExit(f"Symlinks are not publishable: {path.relative_to(ROOT)}")
    if path.is_file() and path.suffix not in ALLOWED_ASSETS:
        raise SystemExit(f"Unexpected public asset: {path.relative_to(ROOT)}")

if OUTPUT.exists():
    shutil.rmtree(OUTPUT)
OUTPUT.mkdir()
for filename in ("index.html", ".nojekyll"):
    shutil.copy2(ROOT / filename, OUTPUT / filename)
shutil.copytree(ROOT / "assets", OUTPUT / "assets")
print(f"Packaged {sum(p.is_file() for p in OUTPUT.rglob('*'))} public website files in dist/")
