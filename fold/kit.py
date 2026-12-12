"""Package the viewer and original examples for offline use. Python 3.8+."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parent
files = {
    'Fold.html': 'index.html',
    'Paras-Javeri.png': 'media/Paras-Javeri.png',
    'Book-portfolio.png': 'media/Book-portfolio.png',
    'START HERE.txt': 'start.txt',
}
with ZipFile(root / 'Silkglass-Fold.zip', 'w') as archive:
    for name, source in files.items():
        entry = ZipInfo('Fold/' + name)
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, (root / source).read_bytes(), compress_type=ZIP_DEFLATED)
