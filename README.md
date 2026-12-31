# EstateFlow — Property Management System

EstateFlow is a property management platform designed to help property managers organize property portfolios, units, tenants, leases, rent records, maintenance requests, inspections, and operational expenses.

## Features

- Property portfolio dashboard
- Property registration and management
- Unit management
- Tenant directory and profiles
- Lease management
- Rent tracking and payment records
- Maintenance request management
- Property inspections
- Vendor management
- Expense tracking
- Document management
- Property reports and summaries
- Search and filtering
- Account and profile settings

## Core Workflows

- Connect properties with their units.
- Associate tenants with units through lease records.
- Track rent records against relevant leases.
- Link maintenance requests to properties or units.
- Organize expenses and vendor records.

## Technology Stack

- Python
- Flask
- Flask Blueprints
- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- JSON file-based storage
- Flask Sessions

## Project Structure

```text
EstateFlow/
├── app.py
├── config.py
├── requirements.txt
├── data/
├── blueprints/
│   ├── auth/
│   ├── dashboard/
│   ├── properties/
│   ├── units/
│   ├── tenants/
│   ├── leases/
│   ├── maintenance/
│   └── reports/
├── templates/
├── static/
│   ├── css/
│   ├── js/
│   └── assets/
└── README.md
```

## Installation

```bash
git clone YOUR_REPOSITORY_URL
cd EstateFlow
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Visit `http://127.0.0.1:5000/`.

## Storage

Uses structured local JSON files for properties, tenants, leases, maintenance, expenses, and related records. No database or external API key is required.

Financial transactions and rent payments are simulated records, not actual payment processing.

## Design Direction

A refined property management aesthetic using olive green, warm sand, copper accents, and charcoal.

## Project Goal

To provide a centralized digital workspace for organizing property portfolios and managing everyday property operations.
