
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import type {
  OptimizationResponse,
  NumericValue,
} from "../types/optimization";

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

export function exportOptimizationPDF(
  result: OptimizationResponse
): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  let y = 20;

  function ensureSpace(height: number): void {
    if (y + height > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  }

  function addSectionTitle(title: string): void {
    ensureSpace(25);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(67, 56, 202);

    doc.text(title, margin, y);

    y += 7;
  }

  function addParagraph(text: string): void {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);

    const lines = doc.splitTextToSize(
      text,
      contentWidth
    );

    lines.forEach((line: string) => {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 5;
    });

    y += 3;
  }

  function addTable(
    headers: string[],
    rows: string[][]
  ): void {
    if (rows.length === 0) {
      addParagraph("No results available.");
      return;
    }

    ensureSpace(20);

    autoTable(doc, {
      startY: y,
      head: [headers],
      body: rows,

      theme: "grid",

      margin: {
        top: 15,
        right: margin,
        bottom: 20,
        left: margin,
      },

      styles: {
        font: "helvetica",
        fontSize: 8,
        cellPadding: 3,
        overflow: "linebreak",
        textColor: [51, 65, 85],
        lineColor: [226, 232, 240],
        lineWidth: 0.1,
      },

      headStyles: {
        fillColor: [79, 70, 229],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },

      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },

      showHead: "everyPage",
      rowPageBreak: "avoid",
    });

    const tableDoc = doc as jsPDF & {
      lastAutoTable?: {
        finalY: number;
      };
    };

    y = (tableDoc.lastAutoTable?.finalY ?? y) + 10;
  }

  // ========================================
  // REPORT HEADER
  // ========================================

  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageWidth, 42, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);

  doc.text("TokenWise", margin, 17);

  doc.setFontSize(13);

  doc.text(
    "AI Cost Optimization Report",
    margin,
    27
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  doc.text(
    `Generated: ${new Date().toLocaleDateString("en-GB")}`,
    margin,
    35
  );

  y = 53;

  // ========================================
  // EXECUTIVE SUMMARY
  // ========================================

  addSectionTitle("1. Executive Summary");

  addTable(
    ["Metric", "Estimated Value"],
    [
      [
        "Total Workloads",
        String(result.workload_count),
      ],
      [
        "Current Monthly Cost",
        formatCurrency(
          result.total_current_monthly_cost
        ),
      ],
      [
        "Optimized Monthly Cost",
        formatCurrency(
          result.total_optimized_monthly_cost
        ),
      ],
      [
        "Monthly Savings",
        formatCurrency(
          result.total_monthly_savings
        ),
      ],
      [
        "Annual Savings",
        formatCurrency(
          result.total_annual_savings
        ),
      ],
      [
        "Savings Percentage",
        formatPercentage(
          result.savings_percentage
        ),
      ],
      [
        "Spending Category",
        result.spend_category.toUpperCase(),
      ],
      [
        "Pricing Status",
        result.pricing_status ||
          "Pending verification",
      ],
    ]
  );

  addParagraph(result.message);

  // ========================================
  // COST COMPARISON CHART
  // ========================================

  ensureSpace(65);

  addSectionTitle("2. Monthly Cost Comparison");

  const current = Number(
    result.total_current_monthly_cost
  );

  const optimized = Number(
    result.total_optimized_monthly_cost
  );

  const maxCost = Math.max(
    Number.isFinite(current) ? current : 0,
    Number.isFinite(optimized) ? optimized : 0,
    1
  );

  function drawCostBar(
    label: string,
    value: number,
    color: [number, number, number]
  ): void {
    const width = Number.isFinite(value)
      ? Math.max(
          0,
          Math.min(
            contentWidth,
            (value / maxCost) * contentWidth
          )
        )
      : 0;

    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);

    doc.text(label, margin, y);

    doc.text(
      formatCurrency(value),
      pageWidth - margin,
      y,
      { align: "right" }
    );

    y += 4;

    doc.setFillColor(226, 232, 240);

    doc.roundedRect(
      margin,
      y,
      contentWidth,
      7,
      2,
      2,
      "F"
    );

    if (width > 0) {
      doc.setFillColor(...color);

      doc.rect(
        margin,
        y,
        width,
        7,
        "F"
      );
    }

    y += 17;
  }

  drawCostBar(
    "Current Monthly Cost",
    current,
    [100, 116, 139]
  );

  drawCostBar(
    "Optimized Monthly Cost",
    optimized,
    [22, 163, 74]
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(21, 128, 61);

  doc.text(
    `Estimated reduction: ${formatPercentage(
      result.savings_percentage
    )}`,
    margin,
    y
  );

  y += 12;

  // ========================================
  // WORKLOAD ANALYSIS
  // ========================================

  addSectionTitle("3. Workload Analysis");

  result.workloads.forEach((workload, index) => {
    ensureSpace(40);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);

    doc.text(
      `Workload ${index + 1}`,
      margin,
      y
    );

    y += 7;

    addParagraph(
      `Provider: ${workload.provider} | Model: ${workload.current_model}`
    );

    addTable(
      ["Metric", "Value"],
      [
        [
          "Current Monthly Cost",
          formatCurrency(
            workload.current_monthly_cost
          ),
        ],
        [
          "Optimized Monthly Cost",
          formatCurrency(
            workload.optimized_monthly_cost
          ),
        ],
        [
          "Monthly Savings",
          formatCurrency(
            workload.monthly_savings
          ),
        ],
        [
          "Annual Savings",
          formatCurrency(
            workload.annual_savings
          ),
        ],
        [
          "Savings Percentage",
          formatPercentage(
            workload.savings_percentage
          ),
        ],
        [
          "Recommended Strategy",
          workload.best_strategy.strategy,
        ],
        [
          "Quality Validation Required",
          workload.best_strategy
            .requires_quality_validation
            ? "Yes"
            : "No",
        ],
      ]
    );

    const best = workload.best_strategy;

    if (best.description) {
      addParagraph(best.description);
    }

    if (best.recommended_model) {
      addParagraph(
        `Recommended model: ${best.recommended_model.model_id}`
      );
    }

    if (best.alternative_model) {
      addParagraph(
        `Routing alternative: ${best.alternative_model}`
      );
    }

    if (best.details?.length) {
      best.details.forEach((detail) => {
        addParagraph(
          `${detail.strategy}: ${detail.description} Estimated monthly savings: ${formatCurrency(
            detail.monthly_savings
          )}.`
        );
      });
    }

    if (best.requires_quality_validation) {
      addParagraph(
        "Validate model quality against representative workloads before implementation."
      );
    }

    y += 3;
  });

  // ========================================
  // OPTIMIZATION SCENARIOS
  // ========================================

  addSectionTitle("4. Optimization Scenarios");

  const scenarioRows: string[][] = [];

  result.workloads.forEach((workload, index) => {
    workload.scenarios.forEach((scenario) => {
      scenarioRows.push([
        String(index + 1),
        scenario.strategy,
        formatCurrency(
          scenario.optimized_monthly_cost
        ),
        formatCurrency(
          scenario.monthly_savings
        ),
        scenario.strategy ===
        workload.best_strategy.strategy
          ? "Yes"
          : "No",
      ]);
    });
  });

  addTable(
    [
      "Workload",
      "Strategy",
      "Monthly Cost",
      "Monthly Savings",
      "Selected",
    ],
    scenarioRows
  );

  addParagraph(
    "Alternative scenarios are compared independently and must not be added together."
  );

  // ========================================
  // ALTERNATIVE MODELS
  // ========================================

  addSectionTitle("5. Alternative Models");

  const alternativeRows: string[][] = [];

  result.workloads.forEach((workload, index) => {
    workload.top_alternative_models.forEach(
      (model) => {
        alternativeRows.push([
          String(index + 1),
          model.provider,
          model.model_id,
          formatCurrency(
            model.estimated_monthly_cost
          ),
          formatCurrency(
            model.monthly_savings
          ),
        ]);
      }
    );
  });

  addTable(
    [
      "Workload",
      "Provider",
      "Model",
      "Monthly Cost",
      "Monthly Savings",
    ],
    alternativeRows
  );

  addParagraph(
    "Alternative models require quality, latency and reliability validation."
  );

  // ========================================
  // COMMITTED CAPACITY
  // ========================================

  addSectionTitle("6. Hypothetical Committed Capacity");

  const commitmentRows: string[][] = [];

  result.workloads.forEach((workload, index) => {
    const commitment =
      workload.committed_capacity_scenario;

    if (commitment) {
      commitmentRows.push([
        String(index + 1),
        formatCurrency(
          commitment.optimized_monthly_cost
        ),
        formatCurrency(
          commitment.monthly_savings
        ),
        "No",
      ]);
    }
  });

  addTable(
    [
      "Workload",
      "Estimated Cost",
      "Potential Savings",
      "Included in Totals",
    ],
    commitmentRows
  );

  addParagraph(
    "Committed capacity estimates are hypothetical and depend on actual provider agreements."
  );

  // ========================================
  // DISCLAIMER
  // ========================================

  addSectionTitle("7. Important Notes");

  const notes = [
    "All costs and savings are estimates and are not guaranteed.",
    "Provider pricing remains pending verification.",
    "Model quality must be validated before switching or routing workloads.",
    "Alternative optimization scenarios must not be combined without additional analysis.",
    "Hypothetical committed capacity savings are excluded from selected savings totals.",
    "Actual costs may vary based on usage, provider pricing and contractual agreements.",
  ];

  notes.forEach((note) => {
    addParagraph(`- ${note}`);
  });

  // ========================================
  // PAGE FOOTERS
  // ========================================

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setDrawColor(226, 232, 240);

    doc.line(
      margin,
      pageHeight - 15,
      pageWidth - margin,
      pageHeight - 15
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      "TokenWise | Spend less on AI. Build more.",
      margin,
      pageHeight - 9
    );

    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 9,
      { align: "right" }
    );
  }

  // ========================================
  // DOWNLOAD PDF
  // ========================================

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  doc.save(
    `tokenwise-optimization-report-${date}.pdf`
  );
}
