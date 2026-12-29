# EstateFlow — Flask Local Portfolio Demonstration

**Tagline:** Every Property. One Clear View.

This directory provides a runnable Python Flask edition of EstateFlow powered by Flask Blueprints, Bootstrap 5, Manrope typography, Werkzeug password hashing, Flask sessions, and local JSON files.

> **Important:** EstateFlow is a **local portfolio demonstration**. Rent schedules and payment records are **simulated demonstration entries** stored in local JSON files. No real banking, card processing, external APIs, AI services, or hosted databases are used.

## Quick start

```bash
cd flask_app
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` in your browser.

## Project structure

- `app.py` — Flask application factory, security headers, Blueprint registration, and 404 handler.
- `services/json_store.py` — Atomic local JSON storage sharing the same collection schema (`properties`, `units`, `tenants`, `leases`, `rent_records`, `maintenance`, `inspections`, `expenses`, `vendors`, `documents`, `settings`, `users`).
- `blueprints/auth.py` — Registration, login, logout, password hashing, and session protection.
- `blueprints/portfolio.py` — Dashboard, properties, units, tenants, leases, simulated rent ledger, maintenance, inspections, expenses, vendors, documents, reports, CSV export, and settings.
- `templates/` — Jinja2 templates styled with Bootstrap 5 and EstateFlow's olive/sand/copper design tokens.
- `static/css/estateflow.css` — Design system tokens matching the web platform.

## Security notes

- Set `FLASK_SECRET_KEY` in your environment before running outside local development.
- Uploaded files are validated by extension, size limited, and confined strictly inside `data/uploads/`.
- CSV exports neutralize formula injection prefixes (`=`, `+`, `-`, `@`).
