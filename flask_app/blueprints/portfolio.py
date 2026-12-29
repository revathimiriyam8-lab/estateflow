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
        rent_records=rent_records,
        expenses=expenses,
        occupied_count=sum(1 for u in units if u.get("status") == "Occupied"),
        vacant_count=sum(1 for u in units if u.get("status") == "Vacant"),
        open_maintenance=sum(
            1 for m in maintenance if m.get("status") in ("Open", "In Progress", "Awaiting Parts")
        ),
    )


@portfolio_bp.route("/export/properties.csv")
@login_required
def export_properties():
    properties = read_json("properties", [])
    csv_data = build_csv(
        ["Code", "Name", "Category", "City", "Region", "Floors", "SqFt", "Status"],
        [
            [
                p.get("code"),
                p.get("name"),
                p.get("category"),
                p.get("city"),
                p.get("region"),
                p.get("floors"),
                p.get("totalSqFt"),
                p.get("status"),
            ]
            for p in properties
        ],
    )
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=estateflow-properties.csv"},
    )
