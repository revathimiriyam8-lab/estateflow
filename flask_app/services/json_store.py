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


