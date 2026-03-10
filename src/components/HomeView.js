"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

// Bible verses pool — rotates daily using localStorage
const BIBLE_VERSES = [
    { text: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.", reference: "John 3:16" },
    { text: "I can do all this through him who gives me strength.", reference: "Philippians 4:13" },
    { text: "Trust in the LORD with all your heart and lean not on your own understanding.", reference: "Proverbs 3:5" },
    { text: "The LORD is my shepherd, I lack nothing.", reference: "Psalm 23:1" },
    { text: "And we know that in all things God works for the good of those who love him.", reference: "Romans 8:28" },
    { text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go.", reference: "Joshua 1:9" },
    { text: "Come to me, all you who are weary and burdened, and I will give you rest.", reference: "Matthew 11:28" },
    { text: "The LORD bless you and keep you; the LORD make his face shine on you and be gracious to you.", reference: "Numbers 6:24-25" },
    { text: "For I know the plans I have for you, plans to prosper you and not to harm you, plans to give you hope and a future.", reference: "Jeremiah 29:11" },
    { text: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.", reference: "Philippians 4:6" },
    { text: "Give thanks to the LORD, for he is good; his love endures forever.", reference: "Psalm 107:1" },
    { text: "The steadfast love of the LORD never ceases; his mercies never come to an end; they are new every morning.", reference: "Lamentations 3:22-23" },
    { text: "Seek first his kingdom and his righteousness, and all these things will be given to you as well.", reference: "Matthew 6:33" },
    { text: "Cast your cares on the LORD and he will sustain you; he will never let the righteous be shaken.", reference: "Psalm 55:22" },
];

function getDailyVerse() {
    const today = new Date().toISOString().split("T")[0];
    const stored = typeof window !== "undefined" ? localStorage.getItem("dailyVerse") : null;
    if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.date === today) return parsed.verse;
    }
    // Pick a verse deterministically by day-of-year
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const verse = BIBLE_VERSES[dayOfYear % BIBLE_VERSES.length];
    if (typeof window !== "undefined") {
        localStorage.setItem("dailyVerse", JSON.stringify({ date: today, verse }));
    }
    return verse;
}

// News category API endpoints using free RSS-to-JSON proxy
const NEWS_FEEDS = {
    finance: "https://api.rss2json.com/v1/api.json?rss_url=https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC",
    world: "https://api.rss2json.com/v1/api.json?rss_url=https://feeds.bbci.co.uk/news/world/rss.xml",
    us: "https://api.rss2json.com/v1/api.json?rss_url=https://feeds.bbci.co.uk/news/us-and-canada/rss.xml",
};

export default function HomeView() {
    const [news, setNews] = useState({ finance: [], world: [], us: [] });
    const [activeNewsTab, setActiveNewsTab] = useState("finance");
    const [metalPrices, setMetalPrices] = useState({ gold: null, silver: null, loading: true, error: false });
    const [bibleVerse, setBibleVerse] = useState(null);
    const [weeklyTotals, setWeeklyTotals] = useState({ mileage: 0, expenses: 0 });
    const [topTasks, setTopTasks] = useState([]);
    const [completingTask, setCompletingTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [newsLoading, setNewsLoading] = useState(true);

    // Set daily verse immediately (no network needed)
    useEffect(() => {
        setBibleVerse(getDailyVerse());
    }, []);

    // Fetch Supabase data
    useEffect(() => {
        async function fetchHomeData() {
            setLoading(true);
            const now = new Date();
            const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const isoLastWeek = lastWeek.toISOString().split("T")[0];

            const [{ data: mData }, { data: eData }, { data: tData }] = await Promise.all([
                supabase.from("mileage").select("miles").gte("date", isoLastWeek),
                supabase.from("expenses").select("amount").gte("date", isoLastWeek),
                supabase.from("tasks").select("*").eq("status", "pending").order("due_date", { ascending: true }).limit(5),
            ]);

            setWeeklyTotals({
                mileage: (mData || []).reduce((a, c) => a + (parseFloat(c.miles) || 0), 0),
                expenses: (eData || []).reduce((a, c) => a + (parseFloat(c.amount) || 0), 0),
            });
            setTopTasks(tData || []);
            setLoading(false);
        }
        fetchHomeData();
    }, []);

    // Fetch live Metal Prices via Yahoo Finance (no API key needed)
    useEffect(() => {
        async function fetchMetals() {
            try {
                const [goldRes, silverRes] = await Promise.all([
                    fetch("https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1d&range=1d"),
                    fetch("https://query1.finance.yahoo.com/v8/finance/chart/SI=F?interval=1d&range=1d"),
                ]);
                const goldData = await goldRes.json();
                const silverData = await silverRes.json();
                const goldPrice = goldData?.chart?.result?.[0]?.meta?.regularMarketPrice;
                const silverPrice = silverData?.chart?.result?.[0]?.meta?.regularMarketPrice;
                if (goldPrice && silverPrice) {
                    setMetalPrices({ gold: goldPrice, silver: silverPrice, loading: false, error: false });
                } else {
                    throw new Error("No price data");
                }
            } catch (e) {
                console.error("Metal price fetch error:", e);
                // Fallback to last known Kitco prices
                setMetalPrices({ gold: 5096.20, silver: 83.33, loading: false, error: true });
            }
        }
        fetchMetals();
    }, []);

    // Fetch live News
    useEffect(() => {
        async function fetchAllNews() {
            setNewsLoading(true);
            const results = { finance: [], world: [], us: [] };
            await Promise.all(
                Object.entries(NEWS_FEEDS).map(async ([tab, url]) => {
                    try {
                        const res = await fetch(url);
                        const data = await res.json();
                        if (data.items?.length) {
                            results[tab] = data.items.slice(0, 5).map(item => ({
                                title: item.title,
                                source: item.author || new URL(item.link).hostname.replace("www.", ""),
                                url: item.link,
                            }));
                        }
                    } catch (e) {
                        console.error(`News fetch error [${tab}]:`, e);
                    }
                })
            );
            setNews(results);
            setNewsLoading(false);
        }
        fetchAllNews();
    }, []);

    // Complete a task from the Home view
    async function handleCompleteTask(task) {
        setCompletingTask(task.id);
        const { error } = await supabase
            .from("tasks")
            .update({ status: "completed", completed_at: new Date().toISOString() })
            .eq("id", task.id);
        if (!error) {
            setTopTasks(prev => prev.filter(t => t.id !== task.id));
        }
        setCompletingTask(null);
    }

    const priorityColor = (p) => p === "High" ? "#ef4444" : p === "Medium" ? "#f59e0b" : "#6b7280";

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
            {/* Bible Verse */}
            {bibleVerse && (
                <div className="glass" style={{ padding: "1rem", borderRadius: "12px", background: "rgba(var(--primary-rgb), 0.05)", border: "none" }}>
                    <p style={{ fontSize: "0.85rem", fontStyle: "italic", marginBottom: "0.4rem", color: "var(--primary)", lineHeight: "1.5" }}>
                        "{bibleVerse.text}"
                    </p>
                    <p style={{ fontSize: "0.7rem", fontWeight: "600", textAlign: "right", margin: 0, opacity: 0.7 }}>
                        — {bibleVerse.reference} (NIV)
                    </p>
                </div>
            )}

            {/* Weekly Summary + Market Watch */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div className="glass" style={{ padding: "0.75rem", borderRadius: "12px" }}>
                        <p style={{ fontSize: "0.6rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Week's Miles</p>
                        {loading ? <p style={{ fontSize: "0.8rem", opacity: 0.5 }}>—</p> : (
                            <p style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0 }}>
                                {weeklyTotals.mileage.toFixed(1)} <span style={{ fontSize: "0.7rem", fontWeight: "normal" }}>mi</span>
                            </p>
                        )}
                    </div>
                    <div className="glass" style={{ padding: "0.75rem", borderRadius: "12px" }}>
                        <p style={{ fontSize: "0.6rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Week's Costs</p>
                        {loading ? <p style={{ fontSize: "0.8rem", opacity: 0.5 }}>—</p> : (
                            <p style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0 }}>${weeklyTotals.expenses.toFixed(2)}</p>
                        )}
                    </div>
                </div>

                {/* Market Watch */}
                <div className="glass" style={{ padding: "0.75rem", borderRadius: "12px", background: "linear-gradient(135deg, rgba(212,175,55,0.1) 0%, rgba(192,192,192,0.1) 100%)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <p style={{ fontSize: "0.6rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "0.5rem" }}>
                        Market Watch {metalPrices.error && <span style={{ color: "#f59e0b" }}>*</span>}
                    </p>
                    {metalPrices.loading ? (
                        <p style={{ fontSize: "0.75rem", opacity: 0.5 }}>Fetching prices...</p>
                    ) : (
                        <>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                                <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#d4af37" }}>Gold</span>
                                <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>${metalPrices.gold?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                                <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#c0c0c0" }}>Silver</span>
                                <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>${metalPrices.silver?.toFixed(2)}</span>
                            </div>
                            <p style={{ fontSize: "0.5rem", color: "var(--secondary)", textAlign: "right", margin: 0, opacity: 0.6 }}>
                                {metalPrices.error ? "* Last known (Kitco)" : "Live · Yahoo Finance"}
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* News Tabs */}
            <div>
                <div style={{ display: "flex", gap: "1rem", marginBottom: "0.75rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.25rem" }}>
                    {["finance", "world", "us"].map(tab => (
                        <button key={tab} onClick={() => setActiveNewsTab(tab)} style={{
                            background: "none", border: "none", padding: "0.25rem 0",
                            fontSize: "0.75rem", fontWeight: activeNewsTab === tab ? "700" : "500",
                            color: activeNewsTab === tab ? "var(--primary)" : "var(--secondary)",
                            borderBottom: activeNewsTab === tab ? "2px solid var(--primary)" : "2px solid transparent",
                            textTransform: "capitalize", cursor: "pointer", transition: "all 0.2s"
                        }}>
                            {tab === "us" ? "US" : tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {newsLoading ? (
                        <p style={{ fontSize: "0.75rem", color: "var(--secondary)", textAlign: "center", padding: "0.5rem" }}>Loading headlines...</p>
                    ) : news[activeNewsTab].length === 0 ? (
                        <p style={{ fontSize: "0.75rem", color: "var(--secondary)", textAlign: "center", padding: "0.5rem" }}>No headlines available right now.</p>
                    ) : news[activeNewsTab].map((item, i) => (
                        <a key={i} href={item.url} target="_blank" rel="noopener noreferrer"
                            style={{
                                padding: "0.6rem", borderLeft: "3px solid var(--primary)",
                                background: "var(--input)", borderRadius: "0 8px 8px 0",
                                textDecoration: "none", color: "inherit", display: "block",
                                transition: "transform 0.15s ease"
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = "translateX(4px)"}
                            onMouseLeave={e => e.currentTarget.style.transform = "translateX(0)"}
                        >
                            <p style={{ margin: 0, fontSize: "0.8rem", fontWeight: "600", lineHeight: "1.35" }}>{item.title}</p>
                            <p style={{ margin: "2px 0 0 0", fontSize: "0.65rem", color: "var(--secondary)" }}>{item.source} ↗</p>
                        </a>
                    ))}
                </div>
            </div>

            {/* Tasks Up Next — with completion toggles */}
            <div>
                <h4 style={{ fontSize: "0.8rem", color: "var(--secondary)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Tasks Up Next
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {loading ? (
                        <p style={{ fontSize: "0.75rem", color: "var(--secondary)", textAlign: "center" }}>Loading tasks...</p>
                    ) : topTasks.length === 0 ? (
                        <p style={{ fontSize: "0.75rem", color: "var(--secondary)", textAlign: "center" }}>No pending tasks! 🙌</p>
                    ) : topTasks.map(t => (
                        <div key={t.id} style={{
                            display: "flex", alignItems: "center", gap: "0.6rem",
                            padding: "0.6rem 0.8rem", background: "var(--background)",
                            borderRadius: "10px", border: "1px solid var(--border)",
                            transition: "opacity 0.2s",
                            opacity: completingTask === t.id ? 0.4 : 1
                        }}>
                            {/* Checkbox */}
                            <button
                                onClick={() => handleCompleteTask(t)}
                                disabled={completingTask === t.id}
                                title="Mark as complete"
                                style={{
                                    width: "20px", height: "20px", borderRadius: "50%",
                                    border: "2px solid var(--primary)", background: "none",
                                    cursor: "pointer", flexShrink: 0, display: "flex",
                                    alignItems: "center", justifyContent: "center",
                                    transition: "background 0.2s", padding: 0
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "var(--primary)"}
                                onMouseLeave={e => e.currentTarget.style.background = "none"}
                            >
                                {completingTask === t.id && (
                                    <span style={{ fontSize: "0.6rem", color: "var(--primary)" }}>✓</span>
                                )}
                            </button>
                            {/* Task info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: "0.8rem", fontWeight: "500", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {t.title}
                                </p>
                                {t.priority && (
                                    <span style={{ fontSize: "0.6rem", color: priorityColor(t.priority), fontWeight: "600" }}>
                                        {t.priority}
                                    </span>
                                )}
                            </div>
                            {/* Due date */}
                            <span style={{ fontSize: "0.65rem", color: "var(--secondary)", flexShrink: 0 }}>
                                {t.due_date?.slice(5).replace("-", "/")}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
