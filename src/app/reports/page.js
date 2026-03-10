"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split('-');
    return `${d}-${m}-${y.slice(-2)}`;
};

import { useQuickEntry } from "@/context/QuickEntryContext";

export default function ReportsPage() {
    const { dateRange, activeForm } = useQuickEntry();
    const [mileage, setMileage] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [tasks, setTasks] = useState([]);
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

            const { data: mData } = await supabase.from("mileage").select("*").gte("date", isoDate).order("date", { ascending: false });
            const { data: eData } = await supabase.from("expenses").select("*").gte("date", isoDate).order("date", { ascending: false });
            const { data: tData } = await supabase.from("tasks").select("*").eq("status", "completed").gte("created_at", isoDate).order("created_at", { ascending: false });

            setMileage(mData || []);
            setExpenses(eData || []);
            setTasks(tData || []);
            setLoading(false);
        }
        fetchData();
    }, [dateRange]);

    const SectionHeader = ({ title, showAllHref, count }) => (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1.2rem" }}>{title}</h2>
            {count > 5 && (
                <Link href={`${showAllHref}`} style={{ fontSize: "0.75rem", color: "var(--primary)", fontWeight: "600", textDecoration: "none" }}>
                    See All ({count}) →
                </Link>
            )}
        </div>
    );

    return (
        <div className="container animate-fade-in" style={{ paddingTop: 0 }}>
            {/* Totals removed as they are now in the Global QuickEntry Buttons */}

            {loading ? (
                <p>Updating reports...</p>
            ) : !activeForm && (
                <>
                    <SectionHeader title="Completed Tasks" showAllHref="/reports/tasks" count={tasks.length} />
                    <div className="glass" style={{ borderRadius: "var(--radius)", padding: "1rem", marginBottom: "2rem" }}>
                        {tasks.length === 0 ? <p style={{ fontSize: "0.9rem", color: "var(--secondary)" }}>No completed tasks.</p> : (
                            <ul style={{ listStyle: "none" }}>
                                {tasks.slice(0, 5).map(t => (
                                    <li key={t.id} style={{ marginBottom: "0.5rem", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
                                        <span style={{ fontSize: "0.9rem" }}>✅ {t.title}</span>
                                        <span style={{ fontSize: "0.7rem", color: "var(--secondary)" }}>{t.category}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <SectionHeader title="Mileage Log" showAllHref="/reports/mileage" count={mileage.length} />
                    <div className="glass" style={{ overflowX: "auto", borderRadius: "var(--radius)", marginBottom: "2rem" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                            <thead>
                                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                                    <th style={{ padding: "0.75rem" }}>Date</th>
                                    <th style={{ padding: "0.75rem" }}>Purpose</th>
                                    <th style={{ padding: "0.75rem" }}>Miles</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mileage.slice(0, 5).map((m) => (
                                    <tr key={m.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ padding: "0.75rem" }}>{formatDate(m.date)}</td>
                                        <td style={{ padding: "0.75rem" }}>{m.purpose}</td>
                                        <td style={{ padding: "0.75rem" }}>{m.miles}</td>
                                    </tr>
                                ))}
                                {mileage.length === 0 && <tr><td colSpan="3" style={{ textAlign: "center", padding: "1rem" }}>No mileage data.</td></tr>}
                            </tbody>
                        </table>
                    </div>

                    <SectionHeader title="Expense Log" showAllHref="/reports/expenses" count={expenses.length} />
                    <div className="glass" style={{ overflowX: "auto", borderRadius: "var(--radius)", marginBottom: "2rem" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                            <thead>
                                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                                    <th style={{ padding: "0.75rem" }}>Date</th>
                                    <th style={{ padding: "0.75rem" }}>Client</th>
                                    <th style={{ padding: "0.75rem" }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {expenses.slice(0, 5).map((e) => (
                                    <tr key={e.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ padding: "0.75rem" }}>{formatDate(e.date)}</td>
                                        <td style={{ padding: "0.75rem" }}>{e.client_name}</td>
                                        <td style={{ padding: "0.75rem" }}>${parseFloat(e.amount).toFixed(2)}</td>
                                    </tr>
                                ))}
                                {expenses.length === 0 && <tr><td colSpan="3" style={{ textAlign: "center", padding: "1rem" }}>No expense data.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            <nav style={{
                position: "fixed", bottom: 0, left: 0, right: 0,
                background: "var(--background)", borderTop: "1px solid var(--border)",
                display: "flex", justifyContent: "space-around", padding: "1rem", zIndex: 100
            }}>
                <Link href="/" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--secondary)" }}>
                    <div style={{ fontSize: "1.2rem" }}>🏠</div> Dashboard
                </Link>
                <Link href="/expenses" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--secondary)" }}>
                    <div style={{ fontSize: "1.2rem" }}>🧾</div> Expenses
                </Link>
                <Link href="/mileage" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--secondary)" }}>
                    <div style={{ fontSize: "1.2rem" }}>🛣️</div> Mileage
                </Link>
                <Link href="/reports" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--primary)" }}>
                    <div style={{ fontSize: "1.2rem" }}>📊</div> Reports
                </Link>
            </nav>
            <div style={{ height: "80px" }}></div>
        </div>
    );
}
