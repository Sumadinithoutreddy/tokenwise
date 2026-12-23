
import os
from email.message import EmailMessage

from dotenv import load_dotenv

load_dotenv()


def is_email_enabled() -> bool:
    return (
        os.getenv("EMAIL_ENABLED", "false")
        .strip()
        .lower() == "true"
    )


def format_currency(amount: float) -> str:
    return f"${amount:,.2f}"


def build_report_email(
    name: str,
    email: str,
    monthly_savings: float,
    annual_savings: float,
) -> EmailMessage:

    message = EmailMessage()

    sender_email = os.getenv(
        "SMTP_FROM_EMAIL", ""
    )

    sender_name = os.getenv(
        "SMTP_FROM_NAME", "TokenWise"
    )

    message["Subject"] = (
        "Your TokenWise Optimization Summary"
    )

    message["From"] = (
        f"{sender_name} <{sender_email}>"
        if sender_email
        else "TokenWise <reports@example.com>"
    )

    message["To"] = email

    body = f"""Hello {name},

Thank you for using TokenWise.

YOUR AI COST OPTIMIZATION SUMMARY
----------------------------------------

Estimated monthly savings:
{format_currency(monthly_savings)}

Estimated annual savings:
{format_currency(annual_savings)}

----------------------------------------

These savings are estimates and depend on
actual usage, provider pricing, and model
quality requirements.

You can download your detailed CSV and PDF
optimization reports directly from TokenWise.

Best regards,
TokenWise
LLM Cost Optimizer
"""

    message.set_content(body)

    return message


def prepare_report_email(
    name: str,
    email: str,
    monthly_savings: float,
    annual_savings: float,
) -> dict:

    message = build_report_email(
        name=name,
        email=email,
        monthly_savings=monthly_savings,
        annual_savings=annual_savings,
    )

    return {
        "status": "prepared",
        "email_enabled": is_email_enabled(),
        "subject": message["Subject"],
        "sent": False,
    }

