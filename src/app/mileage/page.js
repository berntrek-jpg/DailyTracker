"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function MileagePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        miles: "",
        purpose: "",
        start_location: "",
        end_location: "",
        date: new Date().toISOString().split("T")[0],
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const { error } = await supabase.from("mileage").insert([
            {
                ...form,
                miles: parseFloat(form.miles),
            },
        ]);

        if (!error) {
            router.push("/");
        } else {
            alert("Error saving mileage: " + error.message);
            setLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in">
            <header style={{ marginBottom: "2rem", display: "flex", alignItems: "center" }}>
                <Link href="/" style={{ marginRight: "1rem", fontSize: "1.5rem" }}>⬅️</Link>
                <h1>Log Mileage</h1>
            </header>

            <form onSubmit={handleSubmit} className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius)", boxShadow: "var(--shadow)" }}>
                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Miles Traveled</label>
                    <input
                        type="number"
                        step="0.1"
                        required
                        value={form.miles}
                        onChange={(e) => setForm({ ...form, miles: e.target.value })}
                        placeholder="0.0"
                    />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Purpose of Trip</label>
                    <input
                        type="text"
                        required
                        value={form.purpose}
                        onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                        placeholder="e.g. Client Site Visit"
                    />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                    <div>
                        <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>From</label>
                        <input
                            type="text"
                            value={form.start_location}
                            onChange={(e) => setForm({ ...form, start_location: e.target.value })}
                            placeholder="Start"
                        />
                    </div>
                    <div>
                        <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>To</label>
                        <input
                            type="text"
                            value={form.end_location}
                            onChange={(e) => setForm({ ...form, end_location: e.target.value })}
                            placeholder="End"
                        />
                    </div>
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
                    {loading ? "Saving..." : "Save Log"}
                </button>
            </form>
        </div>
    );
}
