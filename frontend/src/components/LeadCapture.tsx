
import { useState } from "react";
import type { FormEvent } from "react";

import { submitLead } from "../services/api";

import type {
  OptimizationResponse,
} from "../types/optimization";

import "./LeadCapture.css";

interface LeadCaptureProps {
  result: OptimizationResponse;
}

export default function LeadCapture({
  result,
}: LeadCaptureProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [submitted, setSubmitted] =
    useState(false);

  const [error, setError] = useState("");

  const monthlySavings = Number(
    result.total_monthly_savings
  );

  const annualSavings = Number(
    result.total_annual_savings
  );

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting || submitted) {
      return;
    }

    setError("");

    if (name.trim().length < 2) {
      setError("Please enter a valid name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!consent) {
      setError("Please provide your consent.");
      return;
    }

    if (
      !Number.isFinite(monthlySavings) ||
      !Number.isFinite(annualSavings) ||
      monthlySavings < 0 ||
      annualSavings < 0
    ) {
      setError("Invalid savings estimates.");
      return;
    }

    setSubmitting(true);

    try {
      await submitLead({
        name: name.trim(),
        email: email.trim(),
        company: company.trim() || null,
        monthly_savings: monthlySavings,
        annual_savings: annualSavings,
        consent,
      });

      setSubmitted(true);

      setName("");
      setEmail("");
      setCompany("");
      setConsent(false);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to submit your request."
      );

    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <section
        className="lead-capture lead-success"
        role="status"
      >
        <div className="lead-success-icon">
          ✓
        </div>

        <h2>Thank you for your interest!</h2>

        <p>
          Your request has been received
          successfully.
        </p>

        <p>
          You can continue downloading your
          optimization reports.
        </p>
      </section>
    );
  }

  return (
    <section className="lead-capture">

      <div className="lead-header">

        <span className="lead-badge">
          OPTIONAL
        </span>

        <h2>
          Want to reduce your AI costs further?
        </h2>

        <p>
          Request personalized assistance with
          your AI cost optimization strategy.
        </p>

      </div>

      <form
        className="lead-form"
        onSubmit={handleSubmit}
      >

        <fieldset disabled={submitting}>

          <div className="lead-form-grid">

            <div className="lead-field">

              <label htmlFor="lead-name">
                Full name
              </label>

              <input
                id="lead-name"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                value={name}
                minLength={2}
                maxLength={100}
                onChange={(event) =>
                  setName(event.target.value)
                }
                required
              />

            </div>

            <div className="lead-field">

              <label htmlFor="lead-email">
                Work email
              </label>

              <input
                id="lead-email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                value={email}
                maxLength={254}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
              />

            </div>

            <div className="lead-field lead-full-width">

              <label htmlFor="lead-company">
                Company (optional)
              </label>

              <input
                id="lead-company"
                type="text"
                placeholder="Company name"
                autoComplete="organization"
                value={company}
                maxLength={150}
                onChange={(event) =>
                  setCompany(event.target.value)
                }
              />

            </div>

          </div>

          <div className="lead-privacy-note">
            Your contact details and estimated
            savings will be stored to process
            your request. Report downloads do
            not require submitting this form.
          </div>

          <label className="lead-consent">

            <input
              type="checkbox"
              checked={consent}
              onChange={(event) =>
                setConsent(event.target.checked)
              }
              required
            />

            <span>
              I agree to the storage of these
              details and to being contacted
              regarding AI cost optimization.
            </span>

          </label>

          {error && (
            <div
              className="lead-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="lead-submit-btn"
            disabled={submitting || !consent}
          >
            {submitting
              ? "Submitting..."
              : "Request Optimization Assistance"}
          </button>

        </fieldset>

      </form>

      <p className="lead-footer">
        Optional. Your CSV and PDF downloads
        remain free.
      </p>

    </section>
  );
}
