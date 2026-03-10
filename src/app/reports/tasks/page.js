"use client";
import React, { useState, useEffect, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const dateOnly = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const [y, m, d] = dateOnly.split('-');
    return `${d}-${m}-${y.slice(-2)}`;
};

import { useQuickEntry } from "@/context/QuickEntryContext";

function DetailedTasksContent() {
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

            // Fetch All Tasks
            const { data: results } = await supabase
                .from("tasks")
                .select("*")
                .gte("created_at", isoDate)
                .order("created_at", { ascending: false });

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

            {loading ? <p>Loading tasks...</p> : (
                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                    <section className="glass" style={{ padding: "1.5rem" }}>
                        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Upcoming & Active Tasks</h2>
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            {data.filter(t => t.status === 'pending').map((t) => (
                                <TaskItem key={t.id} task={t} />
                            ))}
                            {data.filter(t => t.status === 'pending').length === 0 && <p style={{ fontSize: "0.85rem", color: "var(--secondary)" }}>No pending tasks in this period.</p>}
                        </div>
                    </section>

                    <section className="glass" style={{ padding: "1.5rem" }}>
                        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Completed History</h2>
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            {data.filter(t => t.status === 'completed').map((t) => (
                                <TaskItem key={t.id} task={t} isDone />
                            ))}
                            {data.filter(t => t.status === 'completed').length === 0 && <p style={{ fontSize: "0.85rem", color: "var(--secondary)" }}>No completed tasks in this period.</p>}
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

function TaskItem({ task, isDone }) {
    return (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "1rem", borderBottom: "1px solid var(--border)", opacity: isDone ? 0.7 : 1 }}>
            <div>
                <h3 style={{ fontSize: "0.95rem", marginBottom: "0.25rem", textDecoration: isDone ? "line-through" : "none" }}>{isDone ? "✅ " : "⏳ "}{task.title}</h3>
                <p style={{ fontSize: "0.75rem", color: "var(--secondary)" }}>
                    {task.category} • {isDone ? `Finished ${formatDate(task.completed_at)}` : `Due ${formatDate(task.due_date)}`}
                </p>
            </div>
            <span style={{ fontSize: "0.6rem", padding: "2px 8px", background: isDone ? "var(--success)" : "var(--primary)", color: "white", borderRadius: "10px" }}>
                {task.priority}
            </span>
        </div>
    );
}

export default function DetailedTasks() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DetailedTasksContent />
        </Suspense>
    );
}
