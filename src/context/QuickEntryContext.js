"use client";
import React, { createContext, useContext, useState } from "react";
import { supabase } from "@/lib/supabase";

const QuickEntryContext = createContext();

export function QuickEntryProvider({ children }) {
    const [activeForm, setActiveForm] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [dateRange, setDateRange] = useState("30");
    const [totals, setTotals] = useState({ mileage: 0, expenses: 0 });

    const [taskForm, setTaskForm] = useState({
        title: "", priority: "Medium", category: "Work",
        start_date: new Date().toISOString().split("T")[0],
        due_date: (() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().split("T")[0]; })(),
    });
    const [mileageForm, setMileageForm] = useState({ miles: "", purpose: "", start_location: "", end_location: "", date: new Date().toISOString().split("T")[0] });
    const [expenseForm, setExpenseForm] = useState({ amount: "", client_name: "", notes: "", date: new Date().toISOString().split("T")[0], receipt_url: null });
    const [expenseFile, setExpenseFile] = useState(null);

    const fetchTotals = async (range) => {
        const now = new Date();
        let filterDate = new Date();
        if (range === "7") filterDate.setDate(now.getDate() - 7);
        else if (range === "30") filterDate.setDate(now.getDate() - 30);
        else if (range === "90") filterDate.setDate(now.getDate() - 90);
        else if (range === "365") filterDate.setFullYear(now.getFullYear() - 1);
        const isoDate = filterDate.toISOString().split('T')[0];

        const { data: mData } = await supabase.from("mileage").select("miles").gte("date", isoDate);
        const { data: eData } = await supabase.from("expenses").select("amount").gte("date", isoDate);

        const mTotal = (mData || []).reduce((acc, curr) => acc + (parseFloat(curr.miles) || 0), 0);
        const eTotal = (eData || []).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);
        setTotals({ mileage: mTotal, expenses: eTotal });
    };

    React.useEffect(() => {
        fetchTotals(dateRange);
    }, [dateRange]);

    const resetForms = () => {
        setTaskForm({ title: "", priority: "Medium", category: "Work", start_date: new Date().toISOString().split("T")[0], due_date: (() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().split("T")[0]; })() });
        setMileageForm({ miles: "", purpose: "", start_location: "", end_location: "", date: new Date().toISOString().split("T")[0] });
        setExpenseForm({ amount: "", client_name: "", notes: "", date: new Date().toISOString().split("T")[0], receipt_url: null });
        setExpenseFile(null);
        setEditingId(null);
        setActiveForm(null);
        setPreviewUrl(null);
    };

    const toggleActiveForm = (type) => {
        if (activeForm === type) resetForms();
        else { resetForms(); setActiveForm(type); }
    };

    const triggerRefresh = () => {
        fetchTotals(dateRange);
        window.dispatchEvent(new CustomEvent("refreshData"));
    };

    const handleTaskSubmit = async (e) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        const { error } = editingId
            ? await supabase.from("tasks").update(taskForm).eq("id", editingId)
            : await supabase.from("tasks").insert([{ ...taskForm, status: "pending" }]);

        if (!error) {
            setTaskForm({ title: "", priority: "Medium", category: "Work", start_date: new Date().toISOString().split("T")[0], due_date: (() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().split("T")[0]; })() });
            setEditingId(null);
            triggerRefresh();
        } else alert(error.message);
        setSubmitting(false);
    };

    const handleMileageSubmit = async (e) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        const payload = { ...mileageForm, miles: parseFloat(mileageForm.miles) };
        const { error } = editingId
            ? await supabase.from("mileage").update(payload).eq("id", editingId)
            : await supabase.from("mileage").insert([payload]);

        if (!error) {
            setMileageForm({ miles: "", purpose: "", start_location: "", end_location: "", date: new Date().toISOString().split("T")[0] });
            setEditingId(null);
            triggerRefresh();
        } else alert(error.message);
        setSubmitting(false);
    };

    const handleExpenseSubmit = async (e) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        let final_receipt_url = editingId ? expenseForm.receipt_url : null;

        if (expenseFile) {
            const fileName = `${Date.now()}_${expenseFile.name.replace(/\s+/g, '_')}`;
            const { error: uploadError } = await supabase.storage.from("receipts").upload(fileName, expenseFile);
            if (uploadError) {
                alert("Storage Error: " + uploadError.message);
                setSubmitting(false);
                return;
            }
            final_receipt_url = fileName;
        }

        const payload = {
            amount: parseFloat(expenseForm.amount) || 0,
            client_name: expenseForm.client_name || "",
            notes: expenseForm.notes || "",
            date: expenseForm.date,
            receipt_url: final_receipt_url
        };

        const { error } = editingId
            ? await supabase.from("expenses").update(payload).eq("id", editingId)
            : await supabase.from("expenses").insert([payload]);

        if (!error) {
            setExpenseForm({ amount: "", client_name: "", notes: "", date: new Date().toISOString().split("T")[0], receipt_url: null });
            setExpenseFile(null);
            setEditingId(null);
            setPreviewUrl(null);
            triggerRefresh();
            alert(editingId ? "Expense updated!" : "Expense saved!");
        } else alert("Database Error: " + error.message);
        setSubmitting(false);
    };

    const handleEditTask = (t) => {
        setTaskForm({ title: t.title, priority: t.priority, category: t.category, start_date: t.start_date || "", due_date: t.due_date || "" });
        setEditingId(t.id); setActiveForm('tasks'); window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEditMileage = (m) => {
        setMileageForm({ miles: m.miles, purpose: m.purpose, start_location: m.start_location, end_location: m.end_location, date: m.date });
        setEditingId(m.id); setActiveForm('mileage'); window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEditExpense = (e) => {
        setExpenseForm({ amount: e.amount, client_name: e.client_name, notes: e.notes, date: e.date, receipt_url: e.receipt_url });
        setEditingId(e.id); setActiveForm('expense'); window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const value = {
        activeForm, setActiveForm, toggleActiveForm,
        taskForm, setTaskForm, handleTaskSubmit, handleEditTask,
        mileageForm, setMileageForm, handleMileageSubmit, handleEditMileage,
        expenseForm, setExpenseForm, handleExpenseSubmit, handleEditExpense,
        expenseFile, setExpenseFile,
        submitting, editingId, setEditingId,
        previewUrl, setPreviewUrl,
        dateRange, setDateRange, totals,
        resetForms
    };

    return <QuickEntryContext.Provider value={value}>{children}</QuickEntryContext.Provider>;
}

export const useQuickEntry = () => useContext(QuickEntryContext);
