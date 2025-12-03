import React, { useEffect, useState } from "react";

function EditTaxModal({
  isOpen,
  record,
  countries,
  onClose,
  onSave,
  isSaving,
}) {
  const [name, setName] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (!record) return;

    setName(record.name || "");
    setSelectedCountry(record.country || "");
  }, [record]);

  if (!isOpen || !record) return null;

  const handleSave = (e) => {
    e.preventDefault();

    const chosen = countries.find(
      (c) => c.name === selectedCountry
    );

    onSave({
      name,
      country: selectedCountry,
      countryId: chosen?.id,
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={() => {
        setDropdownOpen(false); // ✅ close dropdown
        onClose();
      }}
    >
      <div
        className="modal"
        onClick={() => {
          setDropdownOpen(false); // ✅ close dropdown inside modal clicks
        }}
      >
        {/* HEADER */}
        <div
          className="modal-header"
          onClick={(e) => e.stopPropagation()}
        >
          <h2>Edit Customer</h2>

          <button
            className="icon-button icon-button-ghost"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <form
          className="modal-body"
          onSubmit={handleSave}
          onClick={(e) => e.stopPropagation()}
        >
          {/* NAME */}
          <div
            className="form-group"
            onClick={() => setDropdownOpen(false)} // ✅ name click closes dropdown
          >
            <label>
              Name <span style={{ color: "#ef4444" }}>*</span>
            </label>

            <input
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* COUNTRY SELECT */}
          <div
            className="form-group"
            style={{ position: "relative" }}
          >
            <label>Country</label>

            <div
              className="select-input"
              onClick={(e) => {
                e.stopPropagation(); // ✅ don't close modal
                setDropdownOpen(!dropdownOpen);
              }}
            >
              <input
                value={selectedCountry}
                readOnly
                placeholder="Select country"
              />

              <span className="select-icons">
                ✏️ <span className="arrow">▾</span>
              </span>
            </div>

            {dropdownOpen && (
              <div
                className="select-dropdown"
                onClick={(e) => e.stopPropagation()} // ✅ keep open until option pick
              >
                {countries.map((c) => (
                  <div
                    key={c.id}
                    className="select-option"
                    onClick={() => {
                      setSelectedCountry(c.name);
                      setDropdownOpen(false);
                    }}
                  >
                    📍 {c.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div
            className="modal-footer"
            onClick={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTaxModal;
