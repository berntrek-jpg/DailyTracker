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

function DetailedExpensesContent() {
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
            const { data: results } = await supabase.from("expenses").select("*").gte("date", isoDate).order("date", { ascending: false });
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

            {loading ? <p>Loading expenses...</p> : (
                <div className="glass" style={{ overflowX: "auto", borderRadius: "var(--radius)", padding: "1rem" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                        <thead>
                            <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                                <th style={{ padding: "1rem" }}>Date</th>
                                <th style={{ padding: "1rem" }}>Client</th>
                                <th style={{ padding: "1rem" }}>Category</th>
                                <th style={{ padding: "1rem" }}>Notes</th>
                                <th style={{ padding: "1rem" }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((e) => (
                                <tr key={e.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                    <td style={{ padding: "1rem" }}>{formatDate(e.date)}</td>
                                    <td style={{ padding: "1rem" }}>{e.client_name}</td>
                                    <td style={{ padding: "1rem" }}>{e.category || 'General'}</td>
                                    <td style={{ padding: "1rem", fontSize: "0.8rem", color: "var(--secondary)" }}>{e.notes}</td>
                                    <td style={{ padding: "1rem", fontWeight: "600" }}>${parseFloat(e.amount).toFixed(2)}</td>
                                </tr>
                            ))}
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: "center", padding: "2rem", color: "var(--secondary)" }}>No expenses found for this period.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default function DetailedExpenses() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DetailedExpensesContent />
        </Suspense>
    );
}
