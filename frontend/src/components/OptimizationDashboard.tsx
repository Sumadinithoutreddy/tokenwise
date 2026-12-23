import "./OptimizationDashboard.css";
import type {
  OptimizationResponse,
  NumericValue,
} from "../types/optimization";
import { exportOptimizationCSV } from "../services/reportExport";
import LeadCapture from "./LeadCapture";
interface OptimizationDashboardProps {
  result: OptimizationResponse;
}

function formatCurrency(value: NumericValue): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatPercentage(value: NumericValue): string {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? `${amount.toFixed(2)}%`
    : "N/A";
}

function barWidth(value: number, maximum: number): string {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(maximum) ||
    maximum <= 0
  ) {
    return "0%";
  }

  return `${Math.min(100, Math.max(0, value / maximum * 100))}%`;
}

export default function OptimizationDashboard({
  result,
}: OptimizationDashboardProps) {

  const currentCost = Number(
    result.total_current_monthly_cost
  );

  const optimizedCost = Number(
    result.total_optimized_monthly_cost
  );

  const maximumCost = Math.max(
    currentCost,
    optimizedCost,
    0
  );

  const strategySavings: Record<string, number> = {};

  for (const workload of result.workloads) {
    const best = workload.best_strategy;

    if (
      best.strategy === "Caching and batching" &&
      best.details?.length
    ) {
      for (const detail of best.details) {
        strategySavings[detail.strategy] =
          (strategySavings[detail.strategy] || 0) +
          Number(detail.monthly_savings);
      }
    } else {
      strategySavings[best.strategy] =
        (strategySavings[best.strategy] || 0) +
        Number(best.monthly_savings);
    }
  }

  const strategies = Object.entries(strategySavings)
    .filter(([, savings]) =>
      Number.isFinite(savings) && savings > 0
    )
    .sort((a, b) => b[1] - a[1]);

  const maximumSaving = Math.max(
    0,
    ...strategies.map(([, savings]) => savings)
  );

  return (
    <section className="optimization-dashboard">

      <div className="dashboard-header">
        <div>
          <h2>Optimization Dashboard</h2>
          <p>
            Estimated AI spending and cost-saving opportunities
          </p>
        </div>

          <div className="dashboard-actions">
            <span className="dashboard-badge">
              {result.workload_count} Workload(s)
            </span>

            <button
              type="button"
              className="export-btn csv-export-btn"
              onClick={() => exportOptimizationCSV(result)}
            >
              Download CSV
            </button>

            
<button
  type="button"
  className="export-btn pdf-export-btn"
  onClick={async () => {
    try {
      const { exportOptimizationPDF } =
        await import("../services/pdfExport");

      exportOptimizationPDF(result);
    } catch (error) {
      console.error("PDF export failed:", error);

      window.alert(
        "Unable to generate PDF. Please try again."
      );
    }
  }}
>
  Download PDF
</button>

          </div>

        </div>

      <div className="dashboard-warning">
        Pricing and model quality evidence remain
        pending verification. All savings are estimates.
      </div>

      <div className="dashboard-summary-grid">

        <div className="dashboard-summary-card">
          <span>Current Monthly Cost</span>
          <h3>
            {formatCurrency(
              result.total_current_monthly_cost
            )}
          </h3>
          <p>Before optimization</p>
        </div>

        <div className="dashboard-summary-card">
          <span>Optimized Monthly Cost</span>
          <h3>
            {formatCurrency(
              result.total_optimized_monthly_cost
            )}
          </h3>
          <p>Estimated cost after optimization</p>
        </div>

        <div className="dashboard-summary-card savings-card">
          <span>Monthly Savings</span>
          <h3>
            {formatCurrency(
              result.total_monthly_savings
            )}
          </h3>
          <p>
            {formatPercentage(
              result.savings_percentage
            )} estimated reduction
          </p>
        </div>

        <div className="dashboard-summary-card savings-card">
          <span>Annual Savings</span>
          <h3>
            {formatCurrency(
              result.total_annual_savings
            )}
          </h3>
          <p>Projected over 12 months</p>
        </div>

      </div>

      <div className="dashboard-panel">

        <h3>Monthly Cost Comparison</h3>

        <div className="comparison-row">
          <div className="comparison-label">
            <span>Current Cost</span>
            <strong>
              {formatCurrency(currentCost)}
            </strong>
          </div>

          <div className="comparison-track">
            <div
              className="comparison-fill current-fill"
              style={{
                width: barWidth(
                  currentCost,
                  maximumCost
                ),
              }}
            />
          </div>
        </div>

        <div className="comparison-row">
          <div className="comparison-label">
            <span>Optimized Cost</span>
            <strong>
              {formatCurrency(optimizedCost)}
            </strong>
          </div>

          <div className="comparison-track">
            <div
              className="comparison-fill optimized-fill"
              style={{
                width: barWidth(
                  optimizedCost,
                  maximumCost
                ),
              }}
            />
          </div>
        </div>

        <div className="dashboard-insight">
          Estimated cost reduction:{" "}
          <strong>
            {formatPercentage(
              result.savings_percentage
            )}
          </strong>
        </div>

      </div>

      <div className="dashboard-panel">

        <h3>Savings by Optimization Strategy</h3>

        {strategies.length === 0 ? (
          <p>
            No positive savings were identified
            for the selected workloads.
          </p>
        ) : (
          strategies.map(([strategy, savings]) => (
            <div
              className="comparison-row"
              key={strategy}
            >
              <div className="comparison-label">
                <span>{strategy}</span>
                <strong>
                  {formatCurrency(savings)}/mo
                </strong>
              </div>

              <div className="comparison-track">
                <div
                  className="comparison-fill strategy-fill"
                  style={{
                    width: barWidth(
                      savings,
                      maximumSaving
                    ),
                  }}
                />
              </div>
            </div>
          ))
        )}

        <p className="dashboard-note">
          Includes only selected optimization strategies
          to avoid double-counting alternative scenarios.
        </p>

      </div>

      <div className="dashboard-panel">

        <h3>Spending Assessment</h3>

        <span className="spend-category">
          {result.spend_category.toUpperCase()} SPEND
        </span>

        <p>{result.message}</p>

      </div>

      <div className="dashboard-panel">

        <h3>Per-Workload Recommendations</h3>

        {result.workloads.map((workload, index) => (

          <article
            className="workload-result-card"
            key={`${workload.workload_id}-${index}`}
          >

            <div className="workload-result-header">
              <div>
                <h4>Workload {index + 1}</h4>
                <p>
                  {workload.provider} —{" "}
                  {workload.current_model}
                </p>
              </div>

              <span className="workload-saving">
                {formatPercentage(
                  workload.savings_percentage
                )} savings
              </span>
            </div>

            <div className="workload-cost-grid">

              <div>
                <span>Current Cost</span>
                <strong>
                  {formatCurrency(
                    workload.current_monthly_cost
                  )}
                </strong>
              </div>

              <div>
                <span>Optimized Cost</span>
                <strong>
                  {formatCurrency(
                    workload.optimized_monthly_cost
                  )}
                </strong>
              </div>

              <div>
                <span>Monthly Savings</span>
                <strong>
                  {formatCurrency(
                    workload.monthly_savings
                  )}
                </strong>
              </div>

            </div>

            <div className="recommended-strategy">

              <strong>Lowest-cost strategy:</strong>

              <p>
                {workload.best_strategy.strategy}
              </p>

              {workload.best_strategy.description && (
                <p>
                  {workload.best_strategy.description}
                </p>
              )}

              {workload.best_strategy.recommended_model && (
                <p>
                  Suggested model:{" "}
                  {
                    workload.best_strategy
                      .recommended_model.provider
                  }{" "}
                  {
                    workload.best_strategy
                      .recommended_model.model_id
                  }
                </p>
              )}

              {workload.best_strategy.alternative_model && (
                <p>
                  Routing model:{" "}
                  {
                    workload.best_strategy
                      .alternative_provider
                  }{" "}
                  {
                    workload.best_strategy
                      .alternative_model
                  }
                </p>
              )}

              {workload.best_strategy
                .requires_quality_validation && (
                <div className="quality-warning">
                  Quality validation is required before
                  adopting this strategy.
                </div>
              )}

              {workload.best_strategy.details?.map(
                (detail, detailIndex) => (
                  <div
                    className="strategy-detail"
                    key={detailIndex}
                  >
                    <strong>{detail.strategy}</strong>

                    <p>{detail.description}</p>

                    <span>
                      Estimated savings:{" "}
                      {formatCurrency(
                        detail.monthly_savings
                      )}/mo
                    </span>
                  </div>
                )
              )}

            </div>

            <div className="scenario-section">

              <h4>Available Optimization Scenarios</h4>

              <div className="scenario-table-wrapper">
                <table className="scenario-table">
                  <thead>
                    <tr>
                      <th>Strategy</th>
                      <th>Monthly Cost</th>
                      <th>Monthly Savings</th>
                    </tr>
                  </thead>

                  <tbody>
                    {workload.scenarios.map(
                      (scenario, scenarioIndex) => (
                        <tr key={scenarioIndex}>
                          <td>
                            {scenario.strategy}

                            {scenario.strategy ===
                              workload.best_strategy
                                .strategy && (
                              <span className="selected-label">
                                {" "}(Selected)
                              </span>
                            )}

                            {scenario
                              .requires_quality_validation && (
                              <small>
                                {" "}Quality check required
                              </small>
                            )}
                          </td>

                          <td>
                            {formatCurrency(
                              scenario.optimized_monthly_cost
                            )}
                          </td>

                          <td>
                            {formatCurrency(
                              scenario.monthly_savings
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

            </div>

            {workload.top_alternative_models.length > 0 && (
              <div className="alternative-models">

                <h4>Alternative Models</h4>

                {workload.top_alternative_models.map(
                  (model, modelIndex) => (
                    <div
                      className="alternative-model-row"
                      key={modelIndex}
                    >
                      <div>
                        <strong>{model.model_id}</strong>
                        <p>{model.provider}</p>
                      </div>

                      <div>
                        <strong>
                          {formatCurrency(
                            model.estimated_monthly_cost
                          )}/mo
                        </strong>

                        <p>
                          Save{" "}
                          {formatCurrency(
                            model.monthly_savings
                          )}/mo
                        </p>
                      </div>
                    </div>
                  )
                )}

                <p className="dashboard-note">
                  Alternative models require quality
                  validation before migration.
                </p>

              </div>
            )}

            {workload.committed_capacity_scenario && (
              <div className="commitment-card">

                <h4>Committed Capacity Scenario</h4>

                <span className="hypothetical-label">
                  Hypothetical Estimate
                </span>

                <p>
                  Potential monthly savings:{" "}
                  <strong>
                    {formatCurrency(
                      workload.committed_capacity_scenario
                        .monthly_savings
                    )}
                  </strong>
                </p>

                <p>
                  {
                    workload.committed_capacity_scenario
                      .description
                  }
                </p>

                <small>
                  Not included in the selected savings total.
                  Actual discounts and eligibility may vary.
                </small>

              </div>
            )}

          </article>
        ))}

      </div>
      <LeadCapture result={result} />
    </section>
  );
}
