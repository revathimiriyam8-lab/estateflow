from functools import wraps
from datetime import datetime, timezone
from flask import Blueprint, flash, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

from services.json_store import new_id, read_json, write_json

auth_bp = Blueprint("auth", __name__)


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("auth.login"))
        return view(*args, **kwargs)
    return wrapped


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        company = request.form.get("company", "").strip() or "Independent Portfolio"

        if len(name) < 2 or "@" not in email or len(password) < 8:
            flash("Provide your name, a valid email, and a password of at least 8 characters.", "danger")
            return render_template("auth.html", mode="register")

        users = read_json("users", [])
        if any(u.get("email", "").lower() == email for u in users):
            flash("An account already exists for that email address.", "danger")
            return render_template("auth.html", mode="register")

        now = datetime.now(timezone.utc).isoformat()
        user = {
            "id": new_id("user"),
            "name": name,
