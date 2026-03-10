"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useQuickEntry } from "@/context/QuickEntryContext";
import HomeView from "./HomeView";
import TaskView from "./TaskView";

export default function QuickEntry() {
    const {
        activeForm, toggleActiveForm,
        taskForm, setTaskForm, handleTaskSubmit, handleEditTask,
        mileageForm, setMileageForm, handleMileageSubmit, handleEditMileage,
        expenseForm, setExpenseForm, handleExpenseSubmit, handleEditExpense,
        expenseFile, setExpenseFile,
        submitting, editingId,
        previewUrl, setPreviewUrl,
        totals, resetForms
    } = useQuickEntry();

    const [recentMileage, setRecentMileage] = useState([]);
    const [recentExpenses, setRecentExpenses] = useState([]);

    const fetchData = async () => {
        const { data: mData } = await supabase.from("mileage").select("*").order("date", { ascending: false }).limit(5);
        const { data: eData } = await supabase.from("expenses").select("*").order("date", { ascending: false }).limit(5);
        setRecentMileage(mData || []);
        setRecentExpenses(eData || []);
    };

    useEffect(() => {
        fetchData();
        window.addEventListener("refreshData", fetchData);
        return () => window.removeEventListener("refreshData", fetchData);
    }, []);

    const getReceiptUrl = (path) => {
        if (!path) return null;
        const { data } = supabase.storage.from("receipts").getPublicUrl(path);
        return data.publicUrl;
    };

    const handleDeleteMileage = async (e, id) => {
        e.stopPropagation();
        if (!confirm("Delete this mileage log?")) return;
        const { error } = await supabase.from("mileage").delete().eq("id", id);
        if (!error) fetchData();
    };

    const handleDeleteExpense = async (e, id) => {
        e.stopPropagation();
        if (!confirm("Delete this expense?")) return;
        const { error } = await supabase.from("expenses").delete().eq("id", id);
        if (!error) fetchData();
    };

    return (
        <div className="container" style={{ paddingTop: 0, paddingBottom: "1rem" }}>
            {/* Main Action Buttons */}
            <section style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", overflowX: "auto", paddingBottom: "0.5rem" }}>
                <button onClick={() => toggleActiveForm('home')} style={{
                    flex: "0 0 80px", padding: "0.6rem", background: activeForm === 'home' ? "var(--primary)" : "var(--input)", color: activeForm === 'home' ? "white" : "inherit",
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
                }}>
                    <span style={{ fontSize: "0.75rem" }}>🏠 Home</span>
                </button>
                <button onClick={() => toggleActiveForm('tasks')} style={{
                    flex: "0 0 80px", padding: "0.6rem", background: activeForm === 'tasks' ? "var(--primary)" : "var(--input)", color: activeForm === 'tasks' ? "white" : "inherit",
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
                }}>
                    <span style={{ fontSize: "0.75rem" }}>📝 Tasks</span>
                </button>
                <button onClick={() => toggleActiveForm('mileage')} style={{
                    flex: "0 0 80px", padding: "0.6rem", background: activeForm === 'mileage' ? "var(--primary)" : "var(--input)", color: activeForm === 'mileage' ? "white" : "inherit",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: "2px"
                }}>
                    <span style={{ fontSize: "0.75rem" }}>🚗 Mileage</span>
                    <span style={{ fontSize: "0.6rem", opacity: 0.8 }}>{totals.mileage.toFixed(1)} mi</span>
                </button>
                <button onClick={() => toggleActiveForm('expense')} style={{
                    flex: "0 0 80px", padding: "0.6rem", background: activeForm === 'expense' ? "var(--primary)" : "var(--input)", color: activeForm === 'expense' ? "white" : "inherit",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: "2px"
                }}>
                    <span style={{ fontSize: "0.75rem" }}>💰 Expense</span>
                    <span style={{ fontSize: "0.6rem", opacity: 0.8 }}>${totals.expenses.toFixed(2)}</span>
                </button>
            </section>

            {/* Interactive Forms */}
            {activeForm && (
                <div className="glass animate-fade-in" style={{ padding: "1.2rem", borderRadius: "16px", marginBottom: "1.5rem", border: activeForm === 'home' ? "none" : "1px solid var(--primary)" }}>
                    {activeForm === 'home' && <HomeView />}
                    {activeForm === 'mileage' && (
                        <>
                            <form onSubmit={handleMileageSubmit}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                                    <h3 style={{ fontSize: "1rem" }}>{editingId ? "Edit Trip" : "Log Mileage"}</h3>
                                    <button type="button" onClick={resetForms} style={{ background: "none", color: "var(--secondary)", fontSize: "0.7rem", padding: 0 }}>Dismiss</button>
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.75rem" }}>
                                    <input type="number" step="0.1" placeholder="Miles" required value={mileageForm.miles} onChange={e => setMileageForm({ ...mileageForm, miles: e.target.value })} />
                                    <input type="text" placeholder="Purpose" required value={mileageForm.purpose} onChange={e => setMileageForm({ ...mileageForm, purpose: e.target.value })} />
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1rem" }}>
                                    <input type="text" placeholder="From" value={mileageForm.start_location} onChange={e => setMileageForm({ ...mileageForm, start_location: e.target.value })} />
                                    <input type="text" placeholder="To" value={mileageForm.end_location} onChange={e => setMileageForm({ ...mileageForm, end_location: e.target.value })} />
                                </div>
                                <button type="submit" disabled={submitting} style={{ width: "100%" }}>{submitting ? "Saving..." : (editingId ? "Update Log" : "Save Log")}</button>
                            </form>
                            <div style={{ marginTop: "1.5rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                                    <h4 style={{ fontSize: "0.8rem", color: "var(--secondary)" }}>Recent Mileage</h4>
                                    <Link href="/reports/mileage" style={{ fontSize: "0.7rem", color: "var(--primary)", textDecoration: "none" }}>See All →</Link>
                                </div>
                                {recentMileage.map(m => (
                                    <div key={m.id} onClick={() => handleEditMileage(m)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", borderBottom: "1px solid var(--border)", cursor: "pointer", fontSize: "0.8rem" }}>
                                        <div style={{ flex: 1 }}>
                                            <span>{m.purpose} ({m.miles} mi)</span>
                                            <div style={{ fontSize: "0.7rem", color: "var(--secondary)" }}>{m.date.split('-').slice(1).join('/')}</div>
                                        </div>
                                        <button onClick={e => handleDeleteMileage(e, m.id)} style={{ background: "none", border: "none", fontSize: "0.8rem", color: "var(--error)", padding: "4px" }}>🗑️</button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {activeForm === 'expense' && (
                        <>
                            <form onSubmit={handleExpenseSubmit}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                                    <h3 style={{ fontSize: "1rem" }}>{editingId ? "Edit Expense" : "Log Expense"}</h3>
                                    <button type="button" onClick={resetForms} style={{ background: "none", color: "var(--secondary)", fontSize: "0.7rem", padding: 0 }}>Dismiss</button>
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.75rem" }}>
                                    <input type="number" step="0.01" placeholder="Amount ($)" required value={expenseForm.amount} onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })} />
                                    <input type="text" placeholder="Client Name" value={expenseForm.client_name} onChange={e => setExpenseForm({ ...expenseForm, client_name: e.target.value })} />
                                </div>
                                <textarea placeholder="Notes" style={{ marginBottom: "0.75rem" }} value={expenseForm.notes} onChange={e => setExpenseForm({ ...expenseForm, notes: e.target.value })} />
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem" }}>
                                    <label style={{ fontSize: "0.75rem", color: "var(--secondary)" }}>
                                        {expenseForm.receipt_url ? "📄 Receipt Attached" : "📎 Add Receipt"}
                                    </label>
                                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                                        <input type="file" accept="image/*" onChange={e => setExpenseFile(e.target.files[0])} style={{ fontSize: "0.8rem", flex: 1 }} />
                                        {(expenseForm.receipt_url || expenseFile) && (
                                            <button type="button" onClick={() => setPreviewUrl(expenseFile ? URL.createObjectURL(expenseFile) : getReceiptUrl(expenseForm.receipt_url))} style={{ background: "var(--secondary)", padding: "0.4rem 0.8rem", fontSize: "0.7rem" }}>📷 Preview</button>
                                        )}
                                    </div>
                                </div>
                                <button type="submit" disabled={submitting} style={{ width: "100%" }}>{submitting ? "Saving..." : (editingId ? "Update Expense" : "Save Expense")}</button>
                            </form>

                            {previewUrl && (
                                <div style={{ marginTop: "1rem", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--border)" }}>
                                    <img src={previewUrl} style={{ width: "100%", maxHeight: "200px", objectFit: "cover" }} />
                                    <button onClick={() => setPreviewUrl(null)} style={{ width: "100%", borderRadius: 0, padding: "0.4rem", fontSize: "0.7rem", background: "var(--input)", color: "inherit" }}>Close Preview</button>
                                </div>
                            )}

                            <div style={{ marginTop: "1.5rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                                    <h4 style={{ fontSize: "0.8rem", color: "var(--secondary)" }}>Recent Expenses</h4>
                                    <Link href="/reports/expenses" style={{ fontSize: "0.7rem", color: "var(--primary)", textDecoration: "none" }}>See All →</Link>
                                </div>
                                {recentExpenses.map(e => (
                                    <div key={e.id} onClick={() => handleEditExpense(e)} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem 0", borderBottom: "1px solid var(--border)", cursor: "pointer" }}>
                                        {e.receipt_url ? (
                                            <img src={getReceiptUrl(e.receipt_url)} style={{ width: "32px", height: "32px", borderRadius: "4px", objectFit: "cover", border: "1px solid var(--border)" }} alt="Receipt" />
                                        ) : (
                                            <div style={{ width: "32px", height: "32px", borderRadius: "4px", background: "var(--input)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem" }}>💰</div>
                                        )}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                                                <span style={{ fontWeight: "500" }}>{e.client_name || 'General'}</span>
                                                <span>${parseFloat(e.amount).toFixed(2)}</span>
                                            </div>
                                            <div style={{ fontSize: "0.7rem", color: "var(--secondary)" }}>
                                                {e.date.split('-').slice(1).join('/')} {e.notes ? `• ${e.notes.substring(0, 20)}${e.notes.length > 20 ? '...' : ''}` : ''}
                                            </div>
                                        </div>
                                        <button onClick={ev => handleDeleteExpense(ev, e.id)} style={{ background: "none", border: "none", fontSize: "0.8rem", color: "var(--error)", padding: "4px" }}>🗑️</button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {activeForm === 'tasks' && <TaskView />}
                </div>
            )}
        </div>
    );
}
