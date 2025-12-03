import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

const columnHelper = createColumnHelper();

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function TaxesTable({ data, onEdit }) {

  // ✅ COUNTRY FILTER STATE
  const [countryFilter, setCountryFilter] = useState([]);
  const [showFilter, setShowFilter] = useState(false);

  const dropdownRef = useRef(null);

  // ✅ UNIQUE COUNTRY LIST
  const countries = useMemo(
    () => [...new Set(data.map((d) => d.country))],
    [data]
  );

  // ✅ APPLY FILTER
  const filteredData = useMemo(() => {
    if (countryFilter.length === 0) return data;
    return data.filter((row) =>
      countryFilter.includes(row.country)
    );
  }, [data, countryFilter]);

  function toggleCountry(country) {
    setCountryFilter((prev) =>
      prev.includes(country)
        ? prev.filter((c) => c !== country)
        : [...prev, country]
    );
  }

  // ✅ CLOSE DROPDOWN ON OUTSIDE CLICK
  useEffect(() => {
    function handleOutsideClick(e) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setShowFilter(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const columns = useMemo(
    () => [
      columnHelper.accessor("entity", {
        header: "Entity",
      }),

      columnHelper.accessor("gender", {
        header: "Gender",
        cell: (info) => (
          <span className={`pill ${info.getValue()?.toLowerCase()}`}>
            {info.getValue()}
          </span>
        ),
      }),

      columnHelper.accessor("requestDate", {
        header: "Request Date",
        cell: (info) => formatDate(info.getValue()),
      }),

      columnHelper.accessor("country", {
        header: () => (
          <div className="country-header" ref={dropdownRef}>
            Country

            <span
              className="filter-icon"
              onClick={(e) => {
                e.stopPropagation();
                setShowFilter(!showFilter);
              }}
            >
              🔽
            </span>

            {showFilter && (
              <div
                className="filter-dropdown"
                onClick={(e) => e.stopPropagation()} // ✅ keep open on checkbox clicks
              >
                {countries.map((c) => (
                  <label key={c}>
                    <input
                      type="checkbox"
                      checked={countryFilter.includes(c)}
                      onChange={() => toggleCountry(c)}
                    />
                    {c}
                  </label>
                ))}
              </div>
            )}
          </div>
        ),
      }),

      {
        id: "actions",
        cell: ({ row }) => (
          <button
            className="icon-button"
            onClick={() => onEdit(row.original)}
          >
            ✏️
          </button>
        ),
      },
    ],
    [countries, countryFilter, showFilter]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <table className="table">
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th key={header.id}>
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext()
                )}
              </th>
            ))}
          </tr>
        ))}
      </thead>

      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>
                {flexRender(
                  cell.column.columnDef.cell,
                  cell.getContext()
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default TaxesTable;
