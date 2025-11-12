"use client";

import { useMemo, useState } from "react";
import { stringify } from "csv-stringify/browser/esm/sync";

type BrandRecord = {
  brandName: string;
  homepageUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  pinCode?: string;
  previousFunding?: string;
  latestFundingHeadline?: string;
  sourceUrl: string;
};

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<BrandRecord[]>([]);
  const [limit, setLimit] = useState(25);

  const csv = useMemo(() => {
    if (!rows.length) return "";
    return stringify(rows, {
      header: true,
      columns: [
        { key: "brandName", header: "Brand" },
        { key: "homepageUrl", header: "Website" },
        { key: "email", header: "Email" },
        { key: "phone", header: "Phone" },
        { key: "address", header: "Address" },
        { key: "city", header: "City" },
        { key: "pinCode", header: "PIN" },
        { key: "previousFunding", header: "Previous Funding" },
        { key: "latestFundingHeadline", header: "Latest Funding" },
        { key: "sourceUrl", header: "Source" },
      ],
    });
  }, [rows]);

  async function onCrawl() {
    setLoading(true);
    try {
      const res = await fetch("/api/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit }),
      });
      const data = (await res.json()) as { items: BrandRecord[] };
      setRows(data.items);
    } catch (e) {
      console.error(e);
      alert("Failed to crawl. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function downloadCsv() {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "india-funding-brands.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: 8 }}>India Funding Finder Agent</h1>
      <p style={{ opacity: 0.8, marginBottom: 20 }}>
        Crawl trusted Indian funding news sources, infer brand contact details, and export results.
      </p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: 6 }}>Maximum brands</label>
            <input
              className="input"
              type="number"
              value={limit}
              min={5}
              max={200}
              onChange={(e) => setLimit(parseInt(e.target.value || "0", 10))}
            />
          </div>
          <button className="btn" onClick={onCrawl} disabled={loading}>
            {loading ? "Crawling..." : "Crawl now"}
          </button>
          <button className="btn" onClick={downloadCsv} disabled={!rows.length}>
            Export CSV
          </button>
        </div>
      </div>

      {!!rows.length && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Brand</th>
                <th>Website</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>City</th>
                <th>PIN</th>
                <th>Prev Funding</th>
                <th>Latest</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.brandName}</td>
                  <td>
                    {r.homepageUrl ? (
                      <a className="link" href={r.homepageUrl} target="_blank">
                        {new URL(r.homepageUrl).hostname}
                      </a>
                    ) : (
                      <span className="badge">Unknown</span>
                    )}
                  </td>
                  <td>{r.email || <span className="badge">Unknown</span>}</td>
                  <td>{r.phone || <span className="badge">Unknown</span>}</td>
                  <td style={{ maxWidth: 320 }}>
                    {r.address || <span className="badge">Unknown</span>}
                  </td>
                  <td>{r.city || ""}</td>
                  <td>{r.pinCode || ""}</td>
                  <td>{r.previousFunding || ""}</td>
                  <td style={{ maxWidth: 360 }}>{r.latestFundingHeadline || ""}</td>
                  <td>
                    <a className="link" href={r.sourceUrl} target="_blank">
                      Source
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
