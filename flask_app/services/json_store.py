import csv
import io
import json
import os
import secrets
import tempfile
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ.get("ESTATEFLOW_DATA_DIR", BASE_DIR.parent / "data"))
BACKUPS_DIR = DATA_DIR / "backups"
UPLOADS_DIR = DATA_DIR / "uploads"

COLLECTIONS = {
    "users": "users.json",
    "properties": "properties.json",
    "units": "units.json",
    "tenants": "tenants.json",
    "leases": "leases.json",
    "rent_records": "rent_records.json",
    "maintenance": "maintenance.json",
    "inspections": "inspections.json",
    "expenses": "expenses.json",
    "vendors": "vendors.json",
    "documents": "documents.json",
    "settings": "settings.json",
}


def ensure_dirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    BACKUPS_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


def _collection_path(key: str) -> Path:
    if key not in COLLECTIONS:
        raise ValueError(f"Unknown collection: {key}")
    resolved = (DATA_DIR / COLLECTIONS[key]).resolve()
    if DATA_DIR.resolve() not in resolved.parents:
        raise ValueError("Invalid collection path")
    return resolved


def read_json(key: str, default: Any = None) -> Any:
    ensure_dirs()
    path = _collection_path(key)
    if not path.exists():
        return [] if default is None else default
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        return [] if default is None else default


def write_json(key: str, data: Any) -> None:
    """Atomic write using temp file + os.replace to prevent JSON corruption."""
    ensure_dirs()
    target = _collection_path(key)
    fd, tmp_name = tempfile.mkstemp(dir=DATA_DIR, prefix=f".{key}_", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        os.replace(tmp_name, target)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def new_id(prefix: str) -> str:
    return f"{prefix}-{secrets.token_hex(4)}"


def safe_csv_cell(value: Any) -> str:
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def build_csv(headers: list[str], rows: list[list[Any]]) -> str:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow([safe_csv_cell(h) for h in headers])
    for row in rows:
        writer.writerow([safe_csv_cell(cell) for cell in row])
    return buf.getvalue()
