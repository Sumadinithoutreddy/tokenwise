
import sqlite3
from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4


DATABASE_PATH = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "leads.db"
)


def get_connection():
    DATABASE_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    connection = sqlite3.connect(
        DATABASE_PATH,
        timeout=10
    )

    connection.row_factory = sqlite3.Row

    return connection


def initialize_leads_database():
    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS leads (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                company TEXT,
                monthly_savings REAL NOT NULL,
                annual_savings REAL NOT NULL,
                consent INTEGER NOT NULL
                    CHECK (consent = 1),
                created_at TEXT NOT NULL
            )
        """)

        connection.commit()

    finally:
        connection.close()


def create_lead(
    name: str,
    email: str,
    company: str | None,
    monthly_savings: float,
    annual_savings: float,
    consent: bool
):
    if not consent:
        raise ValueError("Consent is required.")

    initialize_leads_database()

    lead_id = str(uuid4())

    created_at = datetime.now(
        timezone.utc
    ).isoformat()

    connection = get_connection()

    try:
        connection.execute("""
            INSERT INTO leads (
                id,
                name,
                email,
                company,
                monthly_savings,
                annual_savings,
                consent,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            lead_id,
            name.strip(),
            email.strip().lower(),
            company.strip() if company else None,
            monthly_savings,
            annual_savings,
            int(consent),
            created_at
        ))

        connection.commit()

        return {
            "id": lead_id,
            "status": "success",
            "message": "Thank you for your interest."
        }

    finally:
        connection.close()
