# TokenWise — Testing Documentation

## 1. Testing Overview

TokenWise uses Pytest to test its deterministic cost
calculation engine, input validation, and optimization
strategies.

Tests use controlled model pricing fixtures to ensure
repeatable results without external API dependencies.

## 2. Testing Tools

- Pytest
- Pydantic validation
- FastAPI Swagger UI
- Manual frontend testing
- TypeScript production build

## 3. Automated Test Cases

### Cost Calculation Tests

| ID | Test Case | Expected Result |
|---|---|---|
| TC01 | Single workload | Monthly cost = $700 |
| TC02 | Annual cost | Annual cost = $8,400 |
| TC03 | Multiple workloads | Monthly cost = $1,400 |
| TC04 | Zero output tokens | Monthly cost = $200 |
| TC05 | Long-context pricing | Monthly cost = $815 |
| TC06 | Unsupported model | ValueError raised |
| TC07 | Negative monthly requests | Validation error |
| TC08 | Invalid percentage | Validation error |

### Optimization Tests

| ID | Test Case | Expected Result |
|---|---|---|
| TC09 | Batch processing | Savings = $175 |
| TC10 | Prompt caching | Savings = $90 |
| TC11 | Batch and cache combined | Savings = $220 |
| TC12 | Full batch eligibility | Savings = $350 |
| TC13 | Cheaper model switching | Savings = $550 |
| TC14 | Frontier quality restriction | Lower tiers excluded |
| TC15 | Model routing | Savings = $385 |
| TC16 | Committed capacity | Savings = $140 |
| TC17 | Best strategy selection | Optimized cost = $150 |
| TC18 | Multiple workload optimization | Annual savings = $13,200 |

## 4. Double-Counting Prevention

Batch processing and prompt caching are applied to
separate request groups.

Example:

- Original monthly cost: $700
- Batch eligibility: 50%
- Repeated prefix: 50%
- Batch savings: $175
- Cache savings on non-batch requests: $45
- Total savings: $220
- Optimized monthly cost: $480

This prevents the same request from receiving both
discounts under the current conservative assumptions.

## 5. Input Validation

The backend validates:

- Supported providers
- Supported model IDs
- Positive monthly request counts
- Positive input token counts
- Non-negative output token counts
- Percentage values between 0 and 100
- Maximum workload count
- Supported task types
- Supported quality requirements

## 6. Manual Frontend Testing

| Feature | Expected Behaviour |
|---|---|
| Provider selection | Displays corresponding models |
| Model selection | Displays model pricing |
| Add workload | Creates another workload |
| Remove workload | Removes selected workload |
| Token calculation | Updates total monthly tokens |
| Page refresh | Restores saved workloads |
| Invalid input | Prevents invalid calculation |
| Calculate button | Calls optimization API |
| Results | Displays cost and savings |
| API failure | Displays an error message |
| Mobile layout | Adapts to smaller screens |

## 7. API Testing

Endpoints tested through FastAPI Swagger UI:

- GET /health
- GET /api/models
- POST /api/calculate
- POST /api/optimize

Swagger documentation:

http://127.0.0.1:8000/docs

## 8. Running Automated Tests

From the backend directory:

    .\venv\Scripts\python.exe -m pytest tests -v

## 9. Frontend Build Verification

From the frontend directory:

    npm.cmd run build

## 10. Test Execution Summary

- Automated test cases written: 18
- Final execution result: Pending final verification

## 11. AI Smart Intake Testing

- Partial workload extraction
- Complete workload extraction
- Structured JSON validation
- Missing field detection
- Mocked Groq API responses
- Frontend API integration
- AI workload preview rendering
- Live AI workload extraction
- Model catalogue validation

Live AI extraction and frontend compilation were
successful. Automated backend test results and
end-to-end optimization results remain pending
verification.


## 12. Optimization Dashboard Testing

- TypeScript optimization response validation
- Numeric string and currency formatting
- Current monthly cost display
- Optimized monthly cost display
- Monthly and annual savings display
- Savings percentage display
- Cost comparison charts
- Strategy-wise savings breakdown
- Individual workload recommendations
- Optimization scenario comparison
- Alternative model recommendations
- Spending category assessment
- Hypothetical committed capacity estimates
- Prevention of double-counting savings
- Responsive dashboard layouts
- Reduced-motion accessibility
- Integration with AI Smart Intake
- Integration with manual workload entry

The dashboard features have been implemented.
Final automated test results, production build
results and live dashboard accuracy remain
pending verification.

## 13. Remaining Testing

- AI workload extraction accuracy
- Invalid JSON response handling
- Invalid workload input handling
- Unsupported model name handling
- Workload confirmation and cancellation
- End-to-end cost optimization
- Dashboard calculation accuracy
- Multiple workload optimization
- Zero-savings scenario handling
- API timeout and failure handling
- Local storage persistence
- Downloadable optimization reports
- CSV export
- Lead capture
- Email delivery
- Public share links
- Rate limiting
- Deployment testing
- Lighthouse performance and accessibility
- Provider pricing accuracy
- Model quality validation

These will be addressed during subsequent development.

---

## 14. CSV Report Export Testing

### Implemented Checks

- CSV file generation and download.
- Monthly and annual savings summaries.
- Individual workload cost breakdowns.
- Optimization strategy comparisons.
- Alternative model recommendations.
- Hypothetical committed capacity scenarios.
- CSV formula injection protection.
- Spreadsheet-compatible formatting.

### Testing Status

- Manual CSV download: Passed.
- Detailed report accuracy: Pending verification.
- Special character handling: Pending verification.

---

## 15. PDF Report Export Testing

### Implemented Features

- PDF generation using jsPDF.
- Structured tables using jsPDF-AutoTable.
- Executive summary and savings estimates.
- Monthly cost comparison visualizations.
- Workload-level recommendations.
- Alternative model comparisons.
- Pricing and quality disclaimers.
- Dynamic import for lazy-loaded PDF generation.

### Testing Status

- Initial PDF integration build: Passed.
- PDF download and rendering: Pending verification.
- Multi-page report formatting: Pending verification.
- Large workload report generation: Pending verification.
- Bundle size after lazy loading: Pending verification.

---

## 16. Lead Capture Testing

### Implemented Validation

- Required full name.
- Valid email address.
- Optional company information.
- Mandatory user consent.
- Non-negative savings estimates.
- Backend request validation.
- Submission loading state.
- Success and error handling.
- Local SQLite database storage.

### API Endpoint

POST /api/leads

### Remaining Verification

- Successful lead submission.
- Invalid email rejection.
- Missing consent rejection.
- Invalid savings rejection.
- SQLite database persistence.
- Duplicate submission handling.
- API failure handling.
- Responsive form layout.

Lead submission remains optional and is not required
for downloading optimization reports.

---

## 17. Email Service Testing

### Implemented Features

- Reusable email template generation.
- Monthly and annual savings formatting.
- Environment-based email configuration.
- Email delivery enable/disable configuration.
- Backend environment configuration template.

### Testing Status

- Email template generation: Implemented.
- Dedicated automated email tests: Pending.
- Actual SMTP transmission: Not implemented.
- PDF email attachments: Not implemented.
- Email delivery confirmation: Not implemented.

Email delivery remains disabled by default.

---

## 18. Security and Privacy Testing

### Implemented Measures

- Pydantic backend request validation.
- Parameterized SQLite queries.
- Explicit lead capture consent.
- CSV formula injection protection.
- Git ignore rules for local database files.
- Environment-based credential configuration.

### Remaining Verification

- Confirm private environment files are ignored.
- Confirm lead database files are ignored.
- Verify no credentials are committed to GitHub.
- API rate limiting.
- Production database access controls.
- Personal data retention and deletion policies.
- Production CORS configuration.
- Deployment security testing.

---

## 19. Day 6 Final Testing Summary

Date: December 23, 2026

| Component | Status |
|---|---|
| Cost Calculation Engine | Implemented |
| Optimization Engine | Implemented |
| AI Workload Intake | Implemented |
| Optimization Dashboard | Implemented |
| CSV Export | Manual Download Passed |
| PDF Export | Implemented |
| PDF Lazy Loading | Implemented |
| Lead Capture API | Implemented |
| SQLite Lead Storage | Implemented |
| Lead Capture Interface | Implemented |
| Email Template Service | Implemented |
| Actual Email Delivery | Not Implemented |
| Final Backend Test Suite | Results Unconfirmed |
| Final Frontend Build | Results Unconfirmed |
| Production Deployment | Pending |

### Conclusion

TokenWise has reached the MVP feature-completion stage.

The application demonstrates AI-powered workload intake,
LLM cost analysis, optimization recommendations,
interactive savings visualizations, downloadable reports,
and optional lead capture.

Further verification, pricing validation, quality
benchmarking, security improvements and production
deployment are required before production use.