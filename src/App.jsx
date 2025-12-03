import React, { useEffect, useState } from "react";
import TaxesTable from "./components/TaxesTable.jsx";
import EditTaxModal from "./components/EditTaxModal.jsx";

const BASE_URL = "https://685013d7e7c42cfd17974a33.mockapi.io";

function App() {
  const [taxes, setTaxes] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);

  // Fetch taxes + countries
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [taxRes, countriesRes] = await Promise.all([
          fetch(`${BASE_URL}/taxes`),
          fetch(`${BASE_URL}/countries`),
        ]);

        if (!taxRes.ok || !countriesRes.ok) {
          throw new Error("Failed to load data");
        }

        const taxesData = await taxRes.json();
        const countriesData = await countriesRes.json();

        setTaxes(taxesData);
        setCountries(countriesData);
      } catch (err) {
        console.error(err);
        setError("Something went wrong while loading data.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleEditClick = (row) => {
    setEditingRecord(row);
  };

  const handleCloseModal = () => {
    setEditingRecord(null);
  };

  const handleSave = async (updatedRecord) => {
    try {
      setSaving(true);
      setError("");

      // Merge existing + updated fields to satisfy assignment requirement
      const payload = {
        ...editingRecord,
        ...updatedRecord,
      };

      const res = await fetch(`${BASE_URL}/taxes/${editingRecord.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Failed to save changes");
      }

      const saved = await res.json();

      // Update local state
      setTaxes((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );

      setEditingRecord(null);
    } catch (err) {
      console.error(err);
      setError("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <div>
          <h1 className="app-title">Tax Requests</h1>
          <p className="app-subtitle">
            Review and edit user details for tax declarations.
          </p>
        </div>
      </header>

      <main className="app-main">
        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loader-wrapper">
            <div className="loader" />
            <span>Loading data…</span>
          </div>
        ) : (
          <div className="card">
            <TaxesTable data={taxes} onEdit={handleEditClick} />
          </div>
        )}
      </main>

      <EditTaxModal
        isOpen={!!editingRecord}
        record={editingRecord}
        countries={countries}
        isSaving={saving}
        onClose={handleCloseModal}
        onSave={handleSave}
      />
    </div>
  );
}

export default App;
