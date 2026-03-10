"use client";
import React, { useState, useEffect, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split('-');
    return `${d}-${m}-${y.slice(-2)}`;
};

import { useQuickEntry } from "@/context/QuickEntryContext";

function DetailedMileageContent() {
    const { dateRange } = useQuickEntry();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const now = new Date();
            let filterDate = new Date();
            if (dateRange === "7") filterDate.setDate(now.getDate() - 7);
            else if (dateRange === "30") filterDate.setDate(now.getDate() - 30);
            else if (dateRange === "90") filterDate.setDate(now.getDate() - 90);
            else if (dateRange === "365") filterDate.setFullYear(now.getFullYear() - 1);

            const isoDate = filterDate.toISOString().split('T')[0];
            const { data: results } = await supabase.from("mileage").select("*").gte("date", isoDate).order("date", { ascending: false });
            setData(results || []);
            setLoading(false);
        }
        fetchData();
    }, [dateRange]);

    return (
        <div className="container animate-fade-in">
            <header style={{ marginBottom: "1rem", display: "flex", alignItems: "center" }}>
                <Link href="/reports" style={{ fontSize: "0.8rem", color: "var(--primary)", textDecoration: "none" }}>← Back to Overview</Link>
            </header>

            {loading ? <p>Loading mileage logs...</p> : (
                <div className="glass" style={{ overflowX: "auto", borderRadius: "var(--radius)", padding: "1rem" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                        <thead>
                            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                                <th style={{ padding: "1rem" }}>Date</th>
                                <th style={{ padding: "1rem" }}>Purpose</th>
                                <th style={{ padding: "1rem" }}>From</th>
                                <th style={{ padding: "1rem" }}>To</th>
                                <th style={{ padding: "1rem" }}>Miles</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((m) => (
                                <tr key={m.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                    <td style={{ padding: "1rem" }}>{formatDate(m.date)}</td>
                                    <td style={{ padding: "1rem" }}>{m.purpose}</td>
                                    <td style={{ padding: "1rem" }}>{m.start_location}</td>
                                    <td style={{ padding: "1rem" }}>{m.end_location}</td>
                                    <td style={{ padding: "1rem" }}>{m.miles}</td>
                                </tr>
                            ))}
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: "center", padding: "2rem", color: "var(--secondary)" }}>No mileage logs found for this period.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default function DetailedMileage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DetailedMileageContent />
        </Suspense>
    );
}
