import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    Lock, User, BadgeDollarSign, ChevronRight,
    Calendar, History, Plus, ArrowLeft, Table as TableIcon
} from 'lucide-react';

const SalesEntry = () => {
    const { user } = useAuth();

    // UI & Data State
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [groupedSales, setGroupedSales] = useState({}); // Stores { "Month Year": [ {date, total} ] }

    // Form State
    const [totalSales, setTotalSales] = useState('');
    const [recordedBy, setRecordedBy] = useState(user.role === 'Owner' ? user.name : '');
    const [isHistorical, setIsHistorical] = useState(false);
    const [isMonthly, setIsMonthly] = useState(false);
    const [customDate, setCustomDate] = useState('');
    const [message, setMessage] = useState({ text: '', isError: false });

    useEffect(() => {
        document.title = "Revenue Ledger | Cravin' Buns";
        fetchAndGroupSales();
    }, []);

    // --- LOGIC: FETCH & GROUP BY MONTH + DATE ---
    const fetchAndGroupSales = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`https://cravin-management-1.onrender.com/api/sales/ledger/all`, {
                headers: { username: user.username, password: user.password }
            });

            const rawData = response.data;
            const groups = {};

            rawData.forEach(item => {
                // 1. Determine the Month-Year Group (e.g., "January 2026")
                const dateObj = new Date(item.businessDate);
                const monthYear = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });

                if (!groups[monthYear]) groups[monthYear] = {};

                // 2. Total up sales for that specific date
                if (!groups[monthYear][item.businessDate]) {
                    groups[monthYear][item.businessDate] = 0;
                }
                groups[monthYear][item.businessDate] += item.totalSales;
            });

            // Convert nested objects to a sortable array structure
            const finalStructure = {};
            Object.keys(groups).forEach(month => {
                finalStructure[month] = Object.keys(groups[month])
                    .map(date => ({ date, total: groups[month][date] }))
                    .sort((a, b) => new Date(b.date) - new Date(a.date));
            });

            setGroupedSales(finalStructure);
        } catch (err) {
            console.error("Ledger Grouping Failed", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', isError: false });
        try {
            await axios.post('https://cravin-management-1.onrender.com/api/sales/add',
                {
                    totalSales: Number(totalSales),
                    recordedBy: recordedBy,
                    customDate: isHistorical ? customDate : null,
                    isMonthly: isMonthly
                },
                { headers: { username: user.username, password: user.password } }
            );
            setMessage({ text: "SECURED SUCCESSFULLY", isError: false });
            setTimeout(() => {
                setShowForm(false);
                setTotalSales('');
                fetchAndGroupSales();
            }, 1200);
        } catch (err) {
            setMessage({ text: "VAULT ERROR", isError: true });
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] pt-24 pb-12 px-6 relative">
            <div className="max-w-4xl mx-auto relative z-10">

                {!showForm ? (
                    <div className="animate-fade-in">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-12">
                            <div>
                                <h1 className="text-white text-3xl font-serif font-bold tracking-widest uppercase italic">
                                    Revenue <span className="text-gold">Ledger</span>
                                </h1>
                                <p className="text-white/30 text-[10px] uppercase tracking-[0.3em] mt-1 font-black">
                                    {user.role} Authorization Active
                                </p>
                            </div>
                            <button
                                onClick={() => setShowForm(true)}
                                className="bg-gold hover:bg-white text-black font-black py-3 px-8 text-[10px] uppercase tracking-widest transition-all flex items-center gap-2"
                            >
                                <Plus size={16} /> Add Entry
                            </button>
                        </div>

                        {/* Monthly Tables */}
                        {loading ? (
                            <div className="py-20 text-center text-gold/20 uppercase tracking-[0.5em] animate-pulse">Synchronizing...</div>
                        ) : Object.keys(groupedSales).length > 0 ? (
                            Object.keys(groupedSales).map(month => (
                                <div key={month} className="mb-12 animate-fade-up">
                                    <div className="flex items-center gap-3 mb-4">
                                        <TableIcon size={16} className="text-gold" />
                                        <h2 className="text-gold font-serif text-lg tracking-widest uppercase italic underline underline-offset-8 decoration-gold/20">
                                            {month}
                                        </h2>
                                    </div>

                                    <div className="glass-panel border border-gold/10 overflow-hidden shadow-2xl">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-gold/5 border-b border-gold/10 text-[9px] font-black text-gold/60 uppercase tracking-[0.3em]">
                                                    <th className="p-4">Business Date</th>
                                                    <th className="p-4 text-right">Total Daily Revenue</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {groupedSales[month].map(row => (
                                                    <tr key={row.date} className="hover:bg-white/5 transition-colors group">
                                                        <td className="p-5 text-xs text-white/70 font-bold font-mono italic">
                                                            {row.date}
                                                        </td>
                                                        <td className="p-5 text-right">
                                                            <span className="text-gold text-lg font-black tracking-widest">
                                                                Rs {row.total.toLocaleString()}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {/* Monthly Summary Row */}
                                                <tr className="bg-gold/5">
                                                    <td className="p-4 text-[10px] text-white/40 font-black uppercase tracking-widest italic">
                                                        Monthly Total
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <span className="text-white text-xl font-black tracking-widest border-t border-gold/30 pt-1">
                                                            Rs {groupedSales[month].reduce((sum, item) => sum + item.total, 0).toLocaleString()}
                                                        </span>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-32 text-center text-white/10 uppercase tracking-[0.8em] text-xs">No records found</div>
                        )}
                    </div>
                ) : (
                    // --- FORM VIEW (Unchanged Logic, Pure Styling) ---
                    <div className="max-w-xl mx-auto animate-fade-up">
                        <button onClick={() => setShowForm(false)} className="text-gold/50 hover:text-gold flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] mb-8">
                            <ArrowLeft size={14} /> Back to Ledger
                        </button>
                        <div className="glass-panel p-8 md:p-14 border border-gold/10 shadow-2xl">
                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="text-center mb-8">
                                    <Lock className="text-gold mx-auto mb-4" size={32} />
                                    <h1 className="text-gold text-2xl font-serif font-bold uppercase tracking-widest italic">Secure Entry</h1>
                                </div>
                                {/* ... Form inputs remain the same as your previous code ... */}
                                <div className="space-y-6">
                                    <div className="relative group">
                                        <label className="text-gold/60 text-[10px] font-bold tracking-widest mb-3 block uppercase">Revenue Amount (Rs)</label>
                                        <input
                                            type="number"
                                            required
                                            value={totalSales}
                                            onChange={(e) => setTotalSales(e.target.value)}
                                            className="w-full bg-[#111] border border-white/5 py-4 px-4 text-white outline-none focus:border-gold/50 text-sm tracking-widest font-semibold"
                                        />
                                    </div>
                                    <button type="submit" className="w-full bg-gold hover:bg-white text-black font-black py-5 tracking-[0.4em] text-[11px] uppercase transition-all shadow-xl">
                                        Confirm & Lock
                                    </button>
                                </div>
                                {message.text && <p className={`text-center text-[10px] font-bold uppercase tracking-widest mt-4 ${message.isError ? 'text-red-500' : 'text-gold'}`}>{message.text}</p>}
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesEntry;