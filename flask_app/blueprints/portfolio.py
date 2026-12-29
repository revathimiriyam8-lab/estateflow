from flask import Blueprint, Response, render_template

from blueprints.auth import login_required
from services.json_store import build_csv, read_json

portfolio_bp = Blueprint("portfolio", __name__)


@portfolio_bp.route("/")
def landing():
    properties = read_json("properties", [])
    units = read_json("units", [])
    occupied = sum(1 for u in units if u.get("status") == "Occupied")
    return render_template(
        "landing.html",
        properties=properties[:4],
        unit_count=len(units),
        occupied_count=occupied,
    )


@portfolio_bp.route("/dashboard")
@login_required
def dashboard():
    properties = read_json("properties", [])
    units = read_json("units", [])
    leases = read_json("leases", [])
    maintenance = read_json("maintenance", [])
    rent_records = read_json("rent_records", [])
    expenses = read_json("expenses", [])
    return render_template(
        "dashboard.html",
        properties=properties,
        units=units,
        leases=leases,
        maintenance=maintenance,
