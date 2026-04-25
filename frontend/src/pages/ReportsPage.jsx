import { useEffect, useState } from "react";
import { apiGet } from "../api.js";

function money(value) {
  return Number(value || 0).toFixed(2);
}

export default function ReportsPage() {
  const [budgetVarianceReport, setBudgetVarianceReport] = useState([]);
  const [fundingStatusReport, setFundingStatusReport] = useState([]);
  const [statusReport, setStatusReport] = useState([]);
  const [categoryReport, setCategoryReport] = useState([]);
  const [clubReport, setClubReport] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      try {
        const [budgetRows, fundingRows, statusRows, categoryRows, clubRows] = await Promise.all([
          apiGet("/reports/budget-variance-summary"),
          apiGet("/reports/funding-request-status"),
          apiGet("/reports/request-status"),
          apiGet("/reports/category-spend"),
          apiGet("/reports/club-budget-usage"),
        ]);
        setBudgetVarianceReport(budgetRows);
        setFundingStatusReport(fundingRows);
        setStatusReport(statusRows);
        setCategoryReport(categoryRows);
        setClubReport(clubRows);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>Reports</h1>
      </div>
      {error && <div className="error-banner">{error}</div>}

      <div className="page-header">
        <h1>Report 1: Budget Variance Summary</h1>
      </div>
      <div className="table-wrap report-block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Total allocated</th>
              <th>Total spent</th>
              <th>Variance</th>
            </tr>
          </thead>
          <tbody>
            {budgetVarianceReport.map((row) => (
              <tr key={row.category_name}>
                <td>{row.category_name}</td>
                <td>${money(row.total_allocated)}</td>
                <td>${money(row.total_spent)}</td>
                <td>${money(row.variance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="page-header">
        <h1>Report 2: Funding Request Status</h1>
      </div>
      <div className="table-wrap report-block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Club</th>
              <th>Total requests</th>
              <th>Approved</th>
              <th>Rejected</th>
              <th>Reviewers</th>
            </tr>
          </thead>
          <tbody>
            {fundingStatusReport.map((row) => (
              <tr key={row.club_name}>
                <td>{row.club_name}</td>
                <td>{row.total_requests}</td>
                <td>{row.approved_requests}</td>
                <td>{row.rejected_requests}</td>
                <td>{row.reviewers ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-wrap report-block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Request count</th>
              <th>Total requested</th>
            </tr>
          </thead>
          <tbody>
            {statusReport.map((row) => (
              <tr key={row.status}>
                <td>{row.status}</td>
                <td>{row.total_requests}</td>
                <td>${money(row.total_amount_requested)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-wrap report-block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Request count</th>
              <th>Total requested</th>
              <th>Total spent</th>
            </tr>
          </thead>
          <tbody>
            {categoryReport.map((row) => (
              <tr key={row.category_name}>
                <td>{row.category_name}</td>
                <td>{row.total_requests}</td>
                <td>${money(row.total_requested)}</td>
                <td>${money(row.total_spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Club</th>
              <th>Total allocated</th>
              <th>Total requested</th>
              <th>Total spent</th>
            </tr>
          </thead>
          <tbody>
            {clubReport.map((row) => (
              <tr key={row.club_name}>
                <td>{row.club_name}</td>
                <td>${money(row.total_allocated)}</td>
                <td>${money(row.total_requested)}</td>
                <td>${money(row.total_spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
