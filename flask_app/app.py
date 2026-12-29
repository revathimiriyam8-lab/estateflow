import os
import secrets
from flask import Flask, render_template

from blueprints.auth import auth_bp
from blueprints.portfolio import portfolio_bp
from services.json_store import ensure_dirs


def create_app() -> Flask:
    ensure_dirs()
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32)
    app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5 MB uploads

    app.register_blueprint(auth_bp)
    app.register_blueprint(portfolio_bp)

