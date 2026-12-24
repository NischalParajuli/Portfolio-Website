"""Load data/resume.json into the API.

    python scripts/seed.py [API_URL]

The key comes from ADMIN_API_KEY, or from .env. Each section listed in the file
is REPLACED, so edits made to those sections through the API are lost.
"""
import json
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def api_key() -> str:
    if key := os.environ.get("ADMIN_API_KEY"):
        return key
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if line.startswith("ADMIN_API_KEY="):
            return line.split("=", 1)[1].strip()
    sys.exit("ADMIN_API_KEY not found")


BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8001").rstrip("/") + "/api/v1"
KEY = api_key()


def call(method: str, path: str, body=None):
    request = urllib.request.Request(
        BASE + path,
        method=method,
        data=None if body is None else json.dumps(body).encode(),
        headers={"X-API-Key": KEY, "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        raw = response.read()
    return json.loads(raw) if raw else None


data = json.loads((ROOT / "data" / "resume.json").read_text(encoding="utf-8"))
data["skills"] = [
    {"name": name, "category": category}
    for category, names in data["skills"].items()
    for name in names
]
for project in data["projects"]:
    project["description"] = "\n".join(project["description"])

call("PUT", "/profile", data.pop("profile"))
for section, items in data.items():
    for old in call("GET", f"/{section}"):
        call("DELETE", f"/{section}/{old['id']}")
    for order, item in enumerate(items):
        call("POST", f"/{section}", {**item, "sort_order": order})
    print(f"{section}: {len(items)}")
