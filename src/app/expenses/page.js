"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function ExpensePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        amount: "",
        client_name: "",
        notes: "",
        date: new Date().toISOString().split("T")[0],
    });
    const [file, setFile] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        let receipt_url = null;

        // 1. Upload receipt if exists
        if (file) {
            const fileExt = file.name.split(".").pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const { data, error: uploadError } = await supabase.storage
                .from("receipts")
                .upload(fileName, file);

            if (!uploadError) {
                receipt_url = fileName;
            } else {
                console.error("Upload error:", uploadError);
            }
        }

        // 2. Save expense
        const { error } = await supabase.from("expenses").insert([
            {
                ...form,
                amount: parseFloat(form.amount),
                receipt_url,
            },
        ]);

        if (!error) {
            router.push("/");
        } else {
            alert("Error saving expense: " + error.message);
            setLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in">
            <header style={{ marginBottom: "2rem", display: "flex", alignItems: "center" }}>
                <Link href="/" style={{ marginRight: "1rem", fontSize: "1.5rem" }}>⬅️</Link>
                <h1>Log Expense</h1>
            </header>

            <form onSubmit={handleSubmit} className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius)", boxShadow: "var(--shadow)" }}>
                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Amount ($)</label>
                    <input
                        type="number"
                        step="0.01"
                        required
                        value={form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        placeholder="0.00"
                    />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Client Name</label>
                    <input
                        type="text"
                        value={form.client_name}
                        onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                        placeholder="e.g. John Doe"
                    />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Meeting Notes</label>
                    <textarea
                        rows="3"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="What was discussed?"
                    />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Receipt Photo</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files[0])}
                        style={{ padding: "0.5rem 0" }}
                    />
                    {file && <p style={{ fontSize: "0.8rem", color: "var(--success)" }}>Selected: {file.name}</p>}
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Date</label>
                    <input
                        type="date"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />
                </div>

                <button type="submit" disabled={loading} style={{ width: "100%" }}>
                    {loading ? "Saving..." : "Save Expense"}
                </button>
            </form>
        </div>
    );
}
