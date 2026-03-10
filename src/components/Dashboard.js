"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useQuickEntry } from "@/context/QuickEntryContext";

export default function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const { toggleActiveForm, handleEditTask, activeForm, dateRange } = useQuickEntry();

    async function fetchData() {
        setLoading(true);
        const now = new Date();
        let filterDate = new Date();
        if (dateRange === "7") filterDate.setDate(now.getDate() - 7);
        else if (dateRange === "30") filterDate.setDate(now.getDate() - 30);
        else if (dateRange === "90") filterDate.setDate(now.getDate() - 90);
        else if (dateRange === "365") filterDate.setFullYear(now.getFullYear() - 1);
        const isoFilterDate = filterDate.toISOString().split('T')[0];

        // Fetch Tasks: All Pending + Completed within dateRange
        const { data: tData } = await supabase
            .from("tasks")
            .select("*")
            .or(`status.eq.pending,and(status.eq.completed,completed_at.gte.${isoFilterDate})`)
            .order("created_at", { ascending: false });

        const sortedTasks = (tData || []).sort((a, b) => {
            if (a.status !== b.status) return a.status === "completed" ? 1 : -1;

            // Sort by Start Date first
            const dateA = a.start_date || "9999-12-31";
            const dateB = b.start_date || "9999-12-31";
            if (dateA !== dateB) return dateA.localeCompare(dateB);

            // Then by Priority
            const prioMap = { High: 3, Medium: 2, Low: 1 };
            return prioMap[b.priority] - prioMap[a.priority];
        });
        setTasks(sortedTasks);
        setLoading(false);
    }

    useEffect(() => {
        fetchData();
        window.addEventListener("refreshData", fetchData);
        return () => window.removeEventListener("refreshData", fetchData);
    }, [dateRange]);

    return (
        <div className="container animate-fade-in" style={{ paddingTop: 0 }}>
            {/* Task Timeline Section */}
            <section className="glass" style={{ padding: "1.2rem", borderRadius: "16px", boxShadow: "var(--shadow)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.2rem" }}>
                    <h2 style={{ fontSize: "1.1rem" }}>Task Timeline</h2>
                    <button onClick={() => toggleActiveForm('tasks')} style={{ padding: "0.3rem 0.6rem", fontSize: "0.7rem", background: activeForm === 'tasks' ? "var(--secondary)" : "var(--primary)" }}>{activeForm === 'tasks' ? "Cancel" : "+ New Task"}</button>
                </div>
                {loading ? <p style={{ fontSize: "0.9rem" }}>Loading workspace...</p> : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                        <div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                                {tasks.filter(t => t.status === "pending").map(t => <TaskCard key={t.id} task={t} onEdit={() => handleEditTask(t)} onToggle={fetchData} />)}
                                {tasks.filter(t => t.status === "pending").length === 0 && <p style={{ textAlign: "center", padding: "1rem", color: "var(--secondary)", fontSize: "0.85rem" }}>All caught up! 🎉</p>}
                            </div>
                        </div>
                        {tasks.filter(t => t.status === "completed").length > 0 && (
                            <div>
                                <h3 style={{ fontSize: "0.85rem", color: "var(--secondary)", marginBottom: "0.75rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
                                    Completed in {dateRange === "365" ? "Last Year" : `Last ${dateRange} Days`}
                                </h3>
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                                    {tasks.filter(t => t.status === "completed").map(t => <TaskCard key={t.id} task={t} onEdit={() => handleEditTask(t)} onToggle={fetchData} />)}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </section>

            <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "var(--background)", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-around", padding: "1rem", zIndex: 100 }}>
                <Link href="/" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--primary)" }}>🏠 Dashboard</Link>
                <Link href="/reports/expenses" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--secondary)" }}>🧾 Expenses</Link>
                <Link href="/reports/mileage" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--secondary)" }}>🛣️ Mileage</Link>
                <Link href="/reports" style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--secondary)" }}>📊 Reports</Link>
            </nav>
            <div style={{ height: "80px" }}></div>
        </div>
    );
}

function TaskCard({ task, onEdit, onToggle }) {
    const formatDateShort = (d) => d ? d.split('-').slice(1).join('/') : "";
    const formatDateFull = (d) => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: '2-digit', day: '2-digit' }) : "";
    const priorityColor = (p) => p === 'High' ? 'var(--error)' : p === 'Medium' ? '#f59e0b' : 'var(--secondary)';

    const toggleStatus = async (e) => {
        e.stopPropagation();
        const newStatus = task.status === "completed" ? "pending" : "completed";
        const completed_at = newStatus === "completed" ? new Date().toISOString() : null;
        await supabase.from("tasks").update({ status: newStatus, completed_at }).eq("id", task.id);
        onToggle();
    };

    const deleteTask = async (e) => {
        e.stopPropagation();
        if (confirm("Delete this task?")) {
            await supabase.from("tasks").delete().eq("id", task.id);
            onToggle();
        }
    };

    return (
        <div style={{ display: "flex", alignItems: "center", padding: "0.5rem 0.75rem", background: "var(--background)", borderRadius: "12px", border: "1px solid var(--border)", opacity: task.status === "completed" ? 0.6 : 1 }}>
            <input type="checkbox" checked={task.status === "completed"} onClick={e => e.stopPropagation()} onChange={toggleStatus} style={{ width: "18px", height: "18px", marginRight: "0.75rem" }} />
            <div onClick={onEdit} style={{ flex: 1, minWidth: 0, cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: "600", fontSize: "0.85rem", textDecoration: task.status === "completed" ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</span>
                    <span style={{ fontSize: "0.55rem", padding: "1px 4px", background: priorityColor(task.priority), color: "white", borderRadius: "4px" }}>{task.priority}</span>
                </div>
                <div style={{ fontSize: "0.6rem", color: "var(--secondary)", display: "flex", gap: "0.5rem" }}>
                    <span>{task.category === 'Work' ? '💼' : '🏠'}</span>
                    <span>{formatDateShort(task.start_date)} — {formatDateFull(task.due_date)}</span>
                </div>
            </div>
            <button onClick={deleteTask} style={{ background: "none", border: "none", fontSize: "0.9rem", color: "var(--error)" }}>🗑️</button>
        </div>
    );
}
