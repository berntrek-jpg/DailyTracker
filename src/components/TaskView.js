"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useQuickEntry } from "@/context/QuickEntryContext";
import Link from "next/link";

export default function TaskView() {
    const {
        taskForm, setTaskForm, handleTaskSubmit, handleEditTask,
        submitting, editingId, resetForms
    } = useQuickEntry();

    const [pendingTasks, setPendingTasks] = useState([]);
    const [completedTasks, setCompletedTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        const { data: pData } = await supabase.from("tasks")
            .select("*")
            .eq("status", "pending")
            .order("due_date", { ascending: true });

        const { data: cData } = await supabase.from("tasks")
            .select("*")
            .eq("status", "completed")
            .order("completed_at", { ascending: false })
            .limit(5);

        setPendingTasks(pData || []);
        setCompletedTasks(cData || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
        window.addEventListener("refreshData", fetchData);
        return () => window.removeEventListener("refreshData", fetchData);
    }, []);

    const toggleStatus = async (task) => {
        const newStatus = task.status === "completed" ? "pending" : "completed";
        const completed_at = newStatus === "completed" ? new Date().toISOString() : null;
        await supabase.from("tasks").update({ status: newStatus, completed_at }).eq("id", task.id);
        fetchData();
    };

    const deleteTask = async (id) => {
        if (confirm("Delete this task?")) {
            await supabase.from("tasks").delete().eq("id", id);
            fetchData();
        }
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Task Entry Form */}
            <form onSubmit={handleTaskSubmit} className="glass" style={{ padding: "1rem", borderRadius: "12px", border: "1px solid var(--primary)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "1rem", margin: 0 }}>{editingId ? "Edit Task" : "Create New Task"}</h3>
                    <button type="button" onClick={resetForms} style={{ background: "none", color: "var(--secondary)", fontSize: "0.7rem", padding: 0 }}>Dismiss</button>
                </div>
                <input type="text" placeholder="Task Title" required style={{ marginBottom: "0.75rem" }} value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <select value={taskForm.category} onChange={e => setTaskForm({ ...taskForm, category: e.target.value })}><option value="Work">💼 Work</option><option value="Personal">🏠 Personal</option></select>
                    <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}><option value="High">🔴 High</option><option value="Medium">🟡 Medium</option><option value="Low">🟢 Low</option></select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1rem" }}>
                    <div style={{ fontSize: "0.6rem", color: "var(--secondary)" }}>Start Date</div>
                    <div style={{ fontSize: "0.6rem", color: "var(--secondary)" }}>Due Date</div>
                    <input type="date" value={taskForm.start_date} onChange={e => setTaskForm({ ...taskForm, start_date: e.target.value })} />
                    <input type="date" value={taskForm.due_date} onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })} />
                </div>
                <button type="submit" disabled={submitting} style={{ width: "100%" }}>{submitting ? "Saving..." : (editingId ? "Update Task" : "Add Task")}</button>
            </form>

            {/* View All History Button */}
            <Link href="/reports/tasks" style={{
                display: "block", textAlign: "center", padding: "0.75rem", background: "var(--input)",
                borderRadius: "12px", fontSize: "0.85rem", fontWeight: "600", color: "var(--primary)", textDecoration: "none"
            }}>
                📂 View All Task History
            </Link>

            {/* Pending Tasks */}
            <section>
                <h4 style={{ fontSize: "0.85rem", color: "var(--secondary)", marginBottom: "0.75rem" }}>Upcoming Tasks ({pendingTasks.length})</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {pendingTasks.map(t => (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "0.75rem", background: "var(--background)", borderRadius: "12px", border: "1px solid var(--border)" }}>
                            <input type="checkbox" checked={false} onChange={() => toggleStatus(t)} style={{ width: "18px", height: "18px", marginRight: "0.75rem" }} />
                            <div onClick={() => handleEditTask(t)} style={{ flex: 1, cursor: "pointer", minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</p>
                                <p style={{ margin: 0, fontSize: "0.65rem", color: "var(--secondary)" }}>{t.priority} • {t.due_date?.split('-').slice(1).join('/')}</p>
                            </div>
                            <button onClick={() => deleteTask(t.id)} style={{ background: "none", border: "none", color: "var(--error)", fontSize: "0.8rem" }}>🗑️</button>
                        </div>
                    ))}
                    {pendingTasks.length === 0 && !loading && <p style={{ textAlign: "center", padding: "1rem", fontSize: "0.8rem", color: "var(--secondary)" }}>No upcoming tasks!</p>}
                </div>
            </section>

            {/* Recently Completed */}
            <section>
                <h4 style={{ fontSize: "0.85rem", color: "var(--secondary)", marginBottom: "0.75rem" }}>Recently Completed</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", opacity: 0.7 }}>
                    {completedTasks.map(t => (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "0.6rem 0.75rem", background: "var(--input)", borderRadius: "12px" }}>
                            <input type="checkbox" checked={true} onChange={() => toggleStatus(t)} style={{ width: "16px", height: "16px", marginRight: "0.75rem" }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: "0.8rem", textDecoration: "line-through" }}>{t.title}</p>
                                <p style={{ margin: 0, fontSize: "0.6rem", color: "var(--secondary)" }}>Done on {t.completed_at?.split('T')[0].split('-').slice(1).join('/')}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
