"""Check every package against its manifest. Nothing is written to disk."""
import hashlib, json, tarfile
from pathlib import Path, PurePosixPath

root = Path(__file__).resolve().parent
sha = lambda data: hashlib.sha256(data).hexdigest()


def package(path, digest, rows):
    data = path.read_bytes()
    assert sha(data) == digest, path.name
    expected = dict(rows)
    seen = set()
    with tarfile.open(path, "r:xz") as tar:
        for member in tar:
            if member.isdir():
                continue
            name = str(PurePosixPath(member.name))
            assert member.isfile() and ".." not in PurePosixPath(name).parts and not name.startswith("/"), name
            assert sha(tar.extractfile(member).read()) == expected[name], name
            seen.add(name)
    assert seen == expected.keys()
    print(f"{path.name}: {len(seen)} files, unchanged")


b = json.loads((root / "legacy-games-b-2026-10-22/manifest.json").read_text())
package(root / "legacy-games-b-2026-10-22/source.tar.xz", b["sha256"], [(r["path"], r["sha256"]) for r in b["files"]])
a = json.loads((root / "MANIFEST.json").read_text())
package(root / "retired-games-2026-10-21.tar.xz", a["sha256"], [(r["path"], r["sha256"]) for r in a["files"]])
j = json.loads((root / "jitem/archive-metrics.json").read_text())
path = root / "jitem/jitem-recovery-2026-10-22.tar.xz"
assert sha(path.read_bytes()) == j["archiveSha256"]
with tarfile.open(path, "r:xz") as tar:
    sums = tar.extractfile("SHA256SUMS") if "SHA256SUMS" in tar.getnames() else tar.extractfile("./SHA256SUMS")
    rows = [line.split("  ") for line in sums.read().decode().strip().split("\n")]
    names = {str(PurePosixPath(m.name)): m for m in tar if m.isfile()}
    for digest, name in rows:
        assert sha(tar.extractfile(names[str(PurePosixPath(name))]).read()) == digest, name
assert len(rows) == j["manifestEntries"]
print(f"{path.name}: {len(rows)} files, unchanged")
