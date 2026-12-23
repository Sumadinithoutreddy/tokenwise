
import type {
  OptimizationResponse,
  NumericValue,
} from "../types/optimization";

type CSVValue = string | number;

function escapeCSV(value: CSVValue): string {
  let text = String(value);

  // Prevent spreadsheet formula injection.
  if (
    typeof value === "string" &&
    /^[\s]*[=+\-@\t\r\n]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function formatNumber(value: NumericValue): string {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? amount.toFixed(2)
    : "N/A";
}

function downloadFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], {
    type: mimeType,
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportOptimizationCSV(
  result: OptimizationResponse
): void {
  const rows: CSVValue[][] = [];

  // Report information

  rows.push(["TokenWise - AI Cost Optimization Report"]);

  rows.push([
    "Generated Date",
    new Date().toISOString(),
  ]);

  rows.push(["Currency", result.currency]);

  rows.push([
    "Pricing Status",
    result.pricing_status || "Pending verification",
  ]);

  rows.push([]);

  // Overall summary

  rows.push(["OPTIMIZATION SUMMARY"]);

  rows.push([
    "Total Workloads",
    result.workload_count,
  ]);

  rows.push([
    "Current Monthly Cost",
    formatNumber(result.total_current_monthly_cost),
  ]);

  rows.push([
    "Optimized Monthly Cost",
    formatNumber(result.total_optimized_monthly_cost),
  ]);

  rows.push([
    "Monthly Savings",
    formatNumber(result.total_monthly_savings),
  ]);

  rows.push([
    "Annual Savings",
    formatNumber(result.total_annual_savings),
  ]);

  rows.push([
    "Savings Percentage",
    formatNumber(result.savings_percentage),
  ]);

  rows.push([
    "Spending Category",
    result.spend_category,
  ]);

  rows.push([]);

  // Individual workload results

  rows.push(["WORKLOAD OPTIMIZATION DETAILS"]);

  rows.push([
    "Workload",
    "Workload ID",
    "Provider",
    "Current Model",
    "Current Monthly Cost",
    "Optimized Monthly Cost",
    "Monthly Savings",
    "Annual Savings",
    "Savings Percentage",
    "Selected Strategy",
    "Quality Validation Required",
  ]);

  result.workloads.forEach((workload, index) => {
    rows.push([
      index + 1,
      workload.workload_id,
      workload.provider,
      workload.current_model,
      formatNumber(workload.current_monthly_cost),
      formatNumber(workload.optimized_monthly_cost),
      formatNumber(workload.monthly_savings),
      formatNumber(workload.annual_savings),
      formatNumber(workload.savings_percentage),
      workload.best_strategy.strategy,
      workload.best_strategy.requires_quality_validation
        ? "Yes"
        : "No",
    ]);
  });

  rows.push([]);

  // Optimization scenarios

  rows.push(["OPTIMIZATION SCENARIOS"]);

  rows.push([
    "Workload",
    "Strategy",
    "Optimized Monthly Cost",
    "Monthly Savings",
    "Selected",
    "Quality Validation Required",
  ]);

  result.workloads.forEach((workload, index) => {
    workload.scenarios.forEach((scenario) => {
      rows.push([
        index + 1,
        scenario.strategy,
        formatNumber(
          scenario.optimized_monthly_cost
        ),
        formatNumber(scenario.monthly_savings),
        scenario.strategy ===
        workload.best_strategy.strategy
          ? "Yes"
          : "No",
        scenario.requires_quality_validation
          ? "Yes"
          : "No",
      ]);
    });
  });

  rows.push([]);

  // Alternative models

  rows.push(["ALTERNATIVE MODELS"]);

  rows.push([
    "Workload",
    "Provider",
    "Model",
    "Estimated Monthly Cost",
    "Monthly Savings",
  ]);

  result.workloads.forEach((workload, index) => {
    workload.top_alternative_models.forEach(
      (model) => {
        rows.push([
          index + 1,
          model.provider,
          model.model_id,
          formatNumber(
            model.estimated_monthly_cost
          ),
          formatNumber(model.monthly_savings),
        ]);
      }
    );
  });

  rows.push([]);

  // Hypothetical committed capacity

  rows.push(["HYPOTHETICAL COMMITTED CAPACITY"]);

  rows.push([
    "Workload",
    "Estimated Monthly Cost",
    "Potential Monthly Savings",
    "Included in Selected Savings",
  ]);

  result.workloads.forEach((workload, index) => {
    const commitment =
      workload.committed_capacity_scenario;

    if (commitment) {
      rows.push([
        index + 1,
        formatNumber(
          commitment.optimized_monthly_cost
        ),
        formatNumber(commitment.monthly_savings),
        "No",
      ]);
    }
  });

  rows.push([]);

  // Disclaimer

  rows.push(["IMPORTANT NOTES"]);

  rows.push([
    "All savings are estimates and are not guaranteed.",
  ]);

  rows.push([
    "Provider pricing remains pending verification.",
  ]);

  rows.push([
    "Alternative models require quality validation.",
  ]);

  rows.push([
    "Alternative scenarios must not be added together.",
  ]);

  rows.push([
    "Hypothetical committed capacity savings are excluded from selected totals.",
  ]);

  const csvContent = rows
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  downloadFile(
    "\uFEFF" + csvContent,
    `tokenwise-optimization-report-${date}.csv`,
    "text/csv;charset=utf-8;"
  );
}
