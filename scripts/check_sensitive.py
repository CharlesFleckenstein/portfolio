# /// script
# requires-python = "==3.12.*"
# dependencies = ["pymupdf~=1.26", "pillow~=11.0"]
# ///
"""Fail if anything that looks sensitive would be committed or published.

Usage:
  check_sensitive.py [PATH ...]   scan files/dirs (default: all tracked files)
  check_sensitive.py --staged     scan the staged version of staged files
  check_sensitive.py --rev SHA    scan files changed in one commit, as of that commit

Extra private terms (one per line, case-insensitive) come from
`sensitive-terms.local` at the repo root and/or the SENSITIVE_TERMS env var.
A line `glob: term` limits the term to matching paths.
"""
import fnmatch
import io
import os
import re
import subprocess
import sys

ROOT = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() or "."

BLOCKED_FILES = [
    ".env", ".env.*", "*.pem", "*.key", "*.p12", "*.pfx", "id_rsa*", "id_ed25519*",
    "*.sqlite", "*.sqlite3", "*.db", "*.xlsx", "*.xls", "*.csv", "*.parquet",
    "*.local", "*.local.*", "credentials*.json", "token*.json", "secrets*", "HANDOFF*",
]

ALLOWED_EMAILS = re.compile(r"@(users\.noreply\.github\.com|example\.(com|org)|anthropic\.com)$", re.I)

PATTERNS = {
    "email address": re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"),
    "phone number": re.compile(r"(?<![\w.])(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}(?![\w.])"),
    "street address": re.compile(r"\b\d{1,5}\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|Avenue|Road|Lane|Drive|Boulevard|Court|Place|Terrace)\b"),
    "private IP address": re.compile(r"\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01])|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\.\d{1,3}\.\d{1,3}\b"),
    "private key": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    "AWS key": re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
    "GitHub token": re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b"),
    "Slack token": re.compile(r"\bxox[abprs]-[A-Za-z0-9-]{10,}"),
    "Google API key": re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b"),
    "API key (sk-)": re.compile(r"\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}"),
    "JWT": re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    "secret assignment": re.compile(r"(?i)\b(?:password|passwd|passcode|secret|api[_-]?key|access[_-]?token|client[_-]?secret)\b\s*[:=]\s*['\"]?[^\s'\"<>]{6,}"),
}


def load_terms():
    lines = []
    path = os.path.join(ROOT, "sensitive-terms.local")
    if os.path.exists(path):
        lines += open(path, encoding="utf-8").read().splitlines()
    lines += os.environ.get("SENSITIVE_TERMS", "").splitlines()
    terms = []
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        glob, sep, term = line.partition(": ")
        terms.append((glob, term) if sep and term else ("*", line))
    return terms


TERMS = load_terms()


def text_findings(rel, text):
    out = []
    for name, rx in PATTERNS.items():
        for m in rx.finditer(text):
            hit = m.group(0)
            if name == "email address" and ALLOWED_EMAILS.search(hit):
                continue
            out.append(f"{name}: {hit[:60]!r}")
    low = text.lower()
    for glob, term in TERMS:
        if fnmatch.fnmatch(rel, glob) and term.lower() in low:
            out.append("private term (from sensitive-terms.local / SENSITIVE_TERMS)")
    return out


def pdf_findings(rel, data):
    import pymupdf
    doc = pymupdf.open(stream=data, filetype="pdf")
    text = "\n".join(page.get_text() for page in doc)
    text += "\n" + "\n".join(str(v) for v in (doc.metadata or {}).values() if v)
    for page in doc:
        text += "\n" + "\n".join(link.get("uri", "") for link in page.get_links())
    return text_findings(rel, text)


def image_findings(data):
    from PIL import Image
    try:
        exif = Image.open(io.BytesIO(data)).getexif()
    except Exception:
        return []
    return ["image has GPS location in EXIF"] if exif.get_ifd(0x8825) else []


def scan(rel, data):
    name = os.path.basename(rel)
    if any(fnmatch.fnmatch(name, g) for g in BLOCKED_FILES):
        return [f"blocked file type ({name})"]
    ext = os.path.splitext(name)[1].lower()
    if ext == ".pdf":
        return pdf_findings(rel, data)
    if ext in (".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp", ".heic"):
        return image_findings(data)
    if b"\0" in data[:8000]:
        return []
    return text_findings(rel, data.decode("utf-8", "replace"))


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, check=True).stdout


def targets(argv):
    if argv[:1] == ["--staged"]:
        names = git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").decode().split("\0")
        return [(n, lambda n=n: git("show", f":{n}")) for n in names if n]
    if argv[:1] == ["--rev"]:
        sha = argv[1]
        names = git("diff-tree", "--root", "--no-commit-id", "-r", "-m", "--name-only", "--diff-filter=ACMR", "-z", sha).decode().split("\0")
        return [(n, lambda n=n: git("show", f"{sha}:{n}")) for n in sorted(set(names)) if n]
    paths = argv or git("ls-files", "-z").decode().split("\0")
    out = []
    for p in filter(None, paths):
        if os.path.isdir(p):
            for d, dirs, files in os.walk(p):
                dirs[:] = [x for x in dirs if x != ".git"]
                out += [os.path.join(d, f) for f in files]
        else:
            out.append(p)
    return [(os.path.relpath(p, ROOT) if os.path.isabs(p) else p, lambda p=p: open(os.path.join(ROOT, p) if not os.path.isabs(p) else p, "rb").read()) for p in out]


def main():
    problems = 0
    for rel, read in targets(sys.argv[1:]):
        if rel.startswith("scripts/check_sensitive.py"):
            continue
        try:
            found = scan(rel, read())
        except FileNotFoundError:
            continue
        for f in found:
            print(f"  {rel}: {f}")
            problems += 1
    if problems:
        print(f"\nSENSITIVE-INFO CHECK FAILED: {problems} finding(s). Remove them before committing or publishing.")
        return 1
    print("Sensitive-info check passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
