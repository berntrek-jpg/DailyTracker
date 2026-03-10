"use client";
import React from "react";
import { useQuickEntry } from "@/context/QuickEntryContext";

export default function GlobalHeader() {
    const { dateRange, setDateRange } = useQuickEntry();

    return (
        <header style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            padding: "1rem 0",
            marginBottom: "0.5rem"
        }}>
            <h1 style={{ fontSize: "1.5rem", margin: 0, whiteSpace: "nowrap" }}>Daily Workspace</h1>

            <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                style={{
                    padding: "0.3rem 0.5rem",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    background: "var(--input)",
                    fontSize: "0.75rem",
                    color: "inherit",
                    cursor: "pointer",
                    width: "auto"
                }}
            >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
                <option value="365">Last Year</option>
            </select>
        </header>
    );
}
