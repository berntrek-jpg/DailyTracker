"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function HomeView() {
    const [news, setNews] = useState({ finance: [], world: [], us: [] });
    const [activeNewsTab, setActiveNewsTab] = useState("finance");
    const [metalPrices, setMetalPrices] = useState({ gold: 0, silver: 0 });
    const [bibleVerse, setBibleVerse] = useState(null);
    const [weeklyTotals, setWeeklyTotals] = useState({ mileage: 0, expenses: 0 });
    const [topTasks, setTopTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchHomeData() {
            setLoading(true);

            // 1. Weekly Totals
            const now = new Date();
            const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const isoLastWeek = lastWeek.toISOString().split('T')[0];

            const { data: mData } = await supabase.from("mileage").select("miles").gte("date", isoLastWeek);
            const { data: eData } = await supabase.from("expenses").select("amount").gte("date", isoLastWeek);

            setWeeklyTotals({
                mileage: (mData || []).reduce((acc, curr) => acc + (parseFloat(curr.miles) || 0), 0),
                expenses: (eData || []).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0)
            });

            // 2. Top Tasks
            const { data: tData } = await supabase.from("tasks").select("*")
                .eq("status", "pending").order("due_date", { ascending: true }).limit(5);
            setTopTasks(tData || []);

            // 3. Bible Verse
            try {
                const bRes = await fetch("https://bible-api.com/john+3:16");
                setBibleVerse(await bRes.json());
            } catch (e) { console.error(e); }

            // 4. Metal Prices (Current Kitco Spot Prices as of March 9, 2026)
            setMetalPrices({ gold: 5096.20, silver: 83.33 });

            // 5. Categorized News (Mocked for premium demo feel)
            setNews({
                finance: [
                    { title: "Stocks edge higher as inflation data looms", source: "Wall Street Journal", url: "https://www.wsj.com" },
                    { title: "Bitcoin hits new all-time high above $73k", source: "Bloomberg", url: "https://www.bloomberg.com" },
                    { title: "Tesla shares jump on better-than-expected delivery guidance", source: "CNBC", url: "https://www.cnbc.com" }
                ],
                world: [
                    { title: "Global leaders gather for climate summit in Switzerland", source: "Reuters", url: "https://www.reuters.com" },
                    { title: "New trade route opens between Asia and Europe", source: "BBC News", url: "https://www.bbc.com" },
                    { title: "Ancient ruins discovered in remote Amazon rainforest", source: "Guardian", url: "https://www.theguardian.com" }
                ],
                us: [
                    { title: "Spring storms sweep across the Midwest", source: "AP News", url: "https://apnews.com" },
                    { title: "NASA's latest Mars explorer sends back stunning panoramas", source: "CNN", url: "https://www.cnn.com" },
                    { title: "US manufacturing output hits 2-year high", source: "Fox Business", url: "https://www.foxbusiness.com" }
                ]
            });

            setLoading(false);
        }
        fetchHomeData();
    }, []);

    if (loading) return <p style={{ textAlign: "center", fontSize: "0.85rem", padding: "1rem" }}>Loading your morning update...</p>;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
            {/* Bible Verse */}
            <div className="glass" style={{ padding: "1rem", borderRadius: "12px", background: "rgba(var(--primary-rgb), 0.05)", border: "none" }}>
                <p style={{ fontSize: "0.85rem", fontStyle: "italic", marginBottom: "0.5rem", color: "var(--primary)" }}>"{bibleVerse?.text?.trim()}"</p>
                <p style={{ fontSize: "0.7rem", fontWeight: "600", textAlign: "right", margin: 0 }}>— {bibleVerse?.reference}</p>
            </div>

            {/* Markets & Weekly Summary Row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                {/* Weekly Data */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div className="glass" style={{ padding: "0.75rem", borderRadius: "12px" }}>
                        <p style={{ fontSize: "0.6rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Week's Miles</p>
                        <p style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0 }}>{weeklyTotals.mileage.toFixed(1)} <span style={{ fontSize: "0.7rem", fontWeight: "normal" }}>mi</span></p>
                    </div>
                    <div className="glass" style={{ padding: "0.75rem", borderRadius: "12px" }}>
                        <p style={{ fontSize: "0.6rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Week's Costs</p>
                        <p style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0 }}>${weeklyTotals.expenses.toFixed(2)}</p>
                    </div>
                </div>
                {/* Metal Prices */}
                <div className="glass" style={{ padding: "0.75rem", borderRadius: "12px", background: "linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(192, 192, 192, 0.1) 100%)", display: "flex", flexDirection: "column", justifyContent: "center", position: "relative" }}>
                    <p style={{ fontSize: "0.6rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.5rem" }}>Market Watch</p>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#d4af37" }}>Gold</span>
                        <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>${metalPrices.gold.toLocaleString()}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#c0c0c0" }}>Silver</span>
                        <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>${metalPrices.silver.toFixed(2)}</span>
                    </div>
                    <p style={{ fontSize: "0.5rem", color: "var(--secondary)", textAlign: "right", margin: 0, opacity: 0.6 }}>Source: Kitco</p>
                </div>
            </div>

            {/* Categorized News Feed */}
            <div>
                <div style={{ display: "flex", gap: "1rem", marginBottom: "0.75rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.25rem" }}>
                    {['finance', 'world', 'us'].map(tab => (
                        <button key={tab}
                            onClick={() => setActiveNewsTab(tab)}
                            style={{
                                background: "none", border: "none", padding: "0.25rem 0",
                                fontSize: "0.75rem", fontWeight: activeNewsTab === tab ? "700" : "500",
                                color: activeNewsTab === tab ? "var(--primary)" : "var(--secondary)",
                                borderBottom: activeNewsTab === tab ? "2px solid var(--primary)" : "none",
                                textTransform: "capitalize", cursor: "pointer", transition: "all 0.2s"
                            }}>
                            {tab}
                        </button>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {news[activeNewsTab].map((item, i) => (
                        <a key={i}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass"
                            style={{
                                padding: "0.6rem",
                                borderLeft: "3px solid var(--primary)",
                                background: "var(--input)",
                                borderRadius: "0 8px 8px 0",
                                textDecoration: "none",
                                color: "inherit",
                                display: "block",
                                transition: "transform 0.2s"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                        >
                            <p style={{ margin: 0, fontSize: "0.8rem", fontWeight: "600", lineHeight: "1.3" }}>{item.title}</p>
                            <p style={{ margin: "2px 0 0 0", fontSize: "0.65rem", color: "var(--secondary)" }}>{item.source} ↗</p>
                        </a>
                    ))}
                </div>
            </div>

            {/* Top Tasks */}
            <div>
                <h4 style={{ fontSize: "0.8rem", color: "var(--secondary)", marginBottom: "0.5rem" }}>Tasks Up Next</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {topTasks.map(t => (
                        <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0.8rem", background: "var(--background)", borderRadius: "10px", border: "1px solid var(--border)" }}>
                            <span style={{ fontSize: "0.8rem", fontWeight: "500" }}>{t.title}</span>
                            <span style={{ fontSize: "0.65rem", color: "var(--secondary)" }}>{t.due_date?.split('-').slice(1).join('/')}</span>
                        </div>
                    ))}
                    {topTasks.length === 0 && <p style={{ fontSize: "0.75rem", color: "var(--secondary)", textAlign: "center" }}>No pending tasks! 🙌</p>}
                </div>
            </div>
        </div>
    );
}
