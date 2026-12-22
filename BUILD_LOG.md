# TokenWise Build Log

## Day 1 — 2026-12-18
**Hours worked:** 0
**Reason:** Missed the first day of development.

## Day 2 — 2026-12-19

**Hours worked:** [3hrs]

**Shipped today:**
- Developed a responsive TokenWise landing page using React, TypeScript and CSS.
- Implemented a manual workload input form with six AI provider options.
- Added multiple workload management, input validation and monthly token calculations.
- Implemented localStorage persistence.
- Performed manual functional testing.

**Learned:**
- React components, useState and useEffect hooks.
- TypeScript interfaces, union types and generics.
- Controlled form inputs and immutable state updates.
- Browser localStorage and JSON serialization.
- Responsive design using CSS.

**Stuck on:**
- Incorrect component imports and code placement between App.tsx and WorkloadForm.tsx.
- Resolved the issue by separating components and correcting import paths.

**Tomorrow:**
- Research official LLM pricing.
- Create the model catalogue and quality tiers.
- Implement the deterministic cost calculation engine.
- Develop cost optimization strategies and automated tests.\

## Day 3 — 2026-12-20

**Hours worked:** [3hrs]

**Shipped today:**
- Created a draft pricing catalogue containing 17 models
  across six AI providers.
- Implemented the deterministic cost calculation engine.
- Implemented prompt caching, batch processing, model
  switching, routing and committed capacity scenarios.
- Implemented task-based model selection.
- Added 18 automated backend test cases.
- Created FastAPI calculation and optimization endpoints.
- Connected the React frontend to the FastAPI backend.
- Implemented dynamic model dropdowns.
- Displayed estimated monthly and annual savings.
- Improved responsive workload form styling.
- Created pricing, model tier and testing documentation.
- Updated Git ignore rules and environment configuration.

**Learned:**
- Deterministic API cost calculations.
- FastAPI and React integration.
- Decimal arithmetic for financial calculations.
- Preventing overlapping optimization discounts.
- Automated testing using Pytest.
- Git ignore rules and environment file management.

**Stuck on:**
- Frontend initially failed to connect to the backend.
- Production build failed because Markdown documentation
  was accidentally pasted into a CSS file.
- Git initially included environment and cache files.
- Full provider pricing and quality evidence verification
  remains pending.

**Tomorrow:**
- Implement AI-powered plain-English workload extraction.
- Add structured JSON validation.
- Implement workload review and editing.
- Build a detailed optimization results dashboard.
- Add per-workload recommendations and comparison charts.

## Day 4 — 2026-12-21

**Hours worked:** [3 hours]

**Shipped today:**
- Integrated the Groq API for AI-powered workload extraction.
- Implemented the `/api/intake` backend endpoint.
- Added natural language workload processing.
- Implemented structured JSON extraction and validation.
- Added partial and complete workload validation.
- Implemented automatic missing field detection.
- Added backend API error handling.
- Created automated AI intake test cases.
- Connected the React frontend to the AI intake endpoint.
- Implemented the AI Smart Intake interface.
- Added automatic workload field population.
- Implemented editable AI-generated workload previews.
- Added model catalogue validation.
- Implemented workload confirmation and draft cancellation.
- Preserved manual workload entry and local storage.
- Added responsive AI intake styling.
- Successfully compiled the updated frontend.
- Successfully tested live AI workload extraction.

**Learned:**
- Integrating external LLM APIs using the Groq SDK.
- Prompt engineering for structured JSON extraction.
- Handling incomplete AI-generated responses.
- Pydantic validation and nullable fields.
- Mocking external API responses using Pytest.
- TypeScript mapped types and nullable interfaces.
- React state management for AI-generated data.
- Validating AI responses against a model catalogue.
- Managing asynchronous API requests and loading states.

**Stuck on:**
- Initial Groq model returned a model-not-found error.
- Incomplete AI responses initially failed schema validation.
- Frontend temporarily failed to connect to the backend.
- Extracted GPT-4o model was unavailable in the displayed
  model catalogue and required manual selection.
- Final automated test and optimization results remain
  pending verification.
- Full provider pricing and quality evidence verification
  remains pending.

**Tomorrow:**
- Build a detailed optimization results dashboard.
- Add per-workload optimization recommendations.
- Implement current versus optimized cost comparison charts.
- Display savings breakdowns by optimization strategy.
- Improve AI model name matching.
- Improve missing field guidance and user experience.
- Verify model catalogue and pricing accuracy.
- Expand automated test coverage.


## Day 5 — 2026-12-22

**Hours worked:** [2 hours]

**Shipped today:**
- Reviewed the existing backend optimization architecture.
- Created TypeScript interfaces for optimization responses.
- Implemented type-safe optimization API integration.
- Added support for numeric string formatting.
- Created a reusable optimization dashboard component.
- Implemented monthly and annual cost summary cards.
- Added current versus optimized cost comparison charts.
- Implemented savings breakdown by optimization strategy.
- Added individual workload recommendation cards.
- Implemented optimization scenario comparison tables.
- Added alternative model recommendations.
- Added spending category assessment.
- Displayed hypothetical committed capacity estimates.
- Added pricing and model quality validation warnings.
- Prevented double-counting of alternative scenario savings
  in the dashboard breakdown.
- Implemented responsive dashboard styling.
- Added reduced-motion accessibility support.
- Integrated the dashboard with the existing workload form.
- Preserved AI Smart Intake and manual workload entry.
- Successfully pushed Day 4 changes to GitHub.

**Learned:**
- TypeScript interfaces for complex API responses.
- Handling Python Decimal values in React.
- Building reusable React dashboard components.
- Dynamic CSS-based data visualization.
- Aggregating savings across multiple workloads.
- Responsive CSS Grid and Flexbox layouts.
- Separating hypothetical and selected optimization scenarios.
- Accessible financial data presentation.
- Resolving TypeScript type compatibility errors.

**Stuck on:**
- TypeScript response types initially conflicted with
  existing workload result types.
- Currency formatting initially rejected numeric strings.
- Backend startup failed because the virtual environment
  was not active.
- Final automated test and production build outputs
  remain unverified.
- Live dashboard appearance and calculation accuracy
  remain pending verification.
- Provider pricing and model quality evidence
  verification remains pending.

**Tomorrow:**
- Implement downloadable optimization reports.
- Add CSV export functionality.
- Implement lead capture functionality.
- Design email report delivery.
- Improve dashboard accessibility.
- Add more automated integration tests.
- Verify provider pricing and model quality evidence.
- Prepare the application for deployment.
