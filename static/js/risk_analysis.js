
document.addEventListener("DOMContentLoaded", loadRiskAnalysis);

async function loadRiskAnalysis() {
    const riskMessage = document.getElementById("riskMessage");
    const riskTarget = document.getElementById("riskTarget");
    const riskTable = document.getElementById("riskTable");

    try {
        // Request the latest risk analysis data from Flask
        const response = await fetch("/api/risk-analysis");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Unable to load risk analysis.");
        }

        // If no scan has been performed
        if (!data.has_scan) {
            riskMessage.textContent = data.message || "Run a scan first.";
            riskTarget.textContent = "No scan available";
            updateRiskCounts([]);
            showEmptyTable("Run a network scan to view findings.");
            return;
        }

        const findings = data.findings || [];

        // Display target information
        riskTarget.textContent = `Target: ${data.target}`;

        // Display the total and severity counts
        updateRiskCounts(findings);

        // Display the findings in the table
        displayFindings(findings);

        riskMessage.textContent =
            `Analysis complete. ${findings.length} finding(s) identified.`;

    } catch (error) {
        console.error("Risk analysis error:", error);

        riskMessage.textContent =
            "Unable to load risk analysis. Check that the Flask server is running.";

        showEmptyTable("Risk analysis data could not be loaded.");
    }
}


// Update total and severity summary cards
function updateRiskCounts(findings) {
    const total = findings.length;

    const high = findings.filter(
        finding => finding.severity.toLowerCase() === "high"
    ).length;

    const medium = findings.filter(
        finding => finding.severity.toLowerCase() === "medium"
    ).length;

    const low = findings.filter(
        finding => finding.severity.toLowerCase() === "low"
    ).length;

    document.getElementById("riskTotal").textContent = total;
    document.getElementById("riskHigh").textContent = high;
    document.getElementById("riskMedium").textContent = medium;
    document.getElementById("riskLow").textContent = low;
}


// Display findings in the table
function displayFindings(findings) {
    const riskTable = document.getElementById("riskTable");

    riskTable.replaceChildren();

    if (findings.length === 0) {
        showEmptyTable("No security findings were identified.");
        return;
    }

    findings.forEach(finding => {
        const row = document.createElement("tr");

        const values = [
            finding.severity || "Unknown",
            finding.host || "Unknown",
            `${finding.port || "-"} / ${finding.protocol || "tcp"}`,
            finding.service || "Unknown",
            finding.title || "Security finding",
            finding.recommendation || "Review this service.",
            finding.status || "Review required"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        riskTable.appendChild(row);
    });
}


// Show a message when there are no findings
function showEmptyTable(message) {
    const riskTable = document.getElementById("riskTable");

    riskTable.replaceChildren();

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 7;
    cell.className = "empty";
    cell.textContent = message;

    row.appendChild(cell);
    riskTable.appendChild(row);
}
