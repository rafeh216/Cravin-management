import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    PlusCircle, CreditCard, ChevronRight, User,
    CheckCircle, Calendar, History, Plus, ArrowLeft,
    Table as TableIcon, Trash2, X
} from 'lucide-react';

const ExpenseList = () => {
    const { user } = useAuth();

    // UI & Data State
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [groupedExpenses, setGroupedExpenses] = useState({});

    // Form State
    const [isHistorical, setIsHistorical] = useState(false);
    const [message, setMessage] = useState({ text: '', isError: false });
    const [formData, setFormData] = useState({
        expenseName: '',
        amount: '',
        category: 'Miscellaneous',
        recordedBy: user.role === 'Owner' ? user.name : '',
        paymentMethod: 'Cash',
        customDate: '',
        isMonthly: false
    });

    useEffect(() => {
        document.title = "Expense Vault | Cravin' Buns";
        fetchAndGroupExpenses();
    }, []);

    // --- LOGIC: FETCH & GROUP BY MONTH + DATE ---
    const fetchAndGroupExpenses = async () => {
        try {
            setLoading(true);
            const res = await axios.get('https://cravin-management-1.onrender.com/api/expenses/all', {
                headers: { username: user.username, password: user.password }
            });

            const rawData = res.data;
            const groups = {};

            rawData.forEach(item => {
                const dateObj = new Date(item.businessDate);
                const monthYear = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });

                if (!groups[monthYear]) groups[monthYear] = [];
                groups[monthYear].push(item);
            });

            // Sort months and dates
            const sortedGroups = {};
            Object.keys(groups).sort((a, b) => new Date(b) - new Date(a)).forEach(month => {
                sortedGroups[month] = groups[month].sort((a, b) => new Date(b.businessDate) - new Date(a.businessDate));
            });

            setGroupedExpenses(sortedGroups);
        } catch (err) {
            console.error("Vault access denied", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', isError: false });

        if (user.role !== 'Owner' && !formData.recordedBy.trim()) {
            setMessage({ text: 'ERROR: SIGNATURE IS REQUIRED', isError: true });
            return;
        }

        try {
            await axios.post('https://cravin-management-1.onrender.com/api/expenses/add', formData, {
                headers: { username: user.username, password: user.password }
            });
            setMessage({ text: 'SUCCESS: ENTRY SECURED IN VAULT', isError: false });

            setTimeout(() => {
                setShowForm(false);
                setFormData({
                    expenseName: '', amount: '', category: 'Miscellaneous',
                    recordedBy: user.role === 'Owner' ? user.name : '',
                    paymentMethod: 'Cash', customDate: '', isMonthly: false
                });
                setIsHistorical(false);
                fetchAndGroupExpenses();
            }, 1200);
        } catch (err) {
            setMessage({ text: 'DENIED: ' + (err.response?.data?.message || 'Server Error'), isError: true });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("PERMANENTLY DELETE FROM VAULT?")) return;
        try {
            await axios.delete(`https://cravin-management-1.onrender.com/api/expenses/${id}`, {
                headers: { username: user.username, password: user.password }
            });
            fetchAndGroupExpenses();
        } catch (err) {
            alert("ACTION DENIED: OWNER ACCESS REQUIRED");
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] pt-24 pb-12 px-6 relative">
            <div className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>

            <div className="max-w-6xl mx-auto relative z-10">

                {!showForm ? (
                    <div className="animate-fade-in">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                            <div>
                                <h1 className="text-white text-3xl font-serif font-bold tracking-widest uppercase italic">
                                    Expense <span className="text-gold text-4xl">Vault</span>
                                </h1>
                                <div className="w-16 h-[1px] bg-gold/30 mt-4"></div>
                            </div>
                            <button
                                onClick={() => setShowForm(true)}
                                className="bg-gold hover:bg-white text-black font-black py-3 px-8 text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 shadow-xl"
                            >
                                <Plus size={16} /> New Expense
                            </button>
                        </div>

                        {/* Monthly Tables */}
                        {loading ? (
                            <div className="py-20 text-center text-gold/20 uppercase tracking-[0.5em] animate-pulse">Syncing Vault...</div>
                        ) : Object.keys(groupedExpenses).length > 0 ? (
                            Object.keys(groupedExpenses).map(month => (
                                <div key={month} className="mb-16 animate-fade-up">
                                    <div className="flex items-center gap-3 mb-6">
                                        <TableIcon size={18} className="text-gold" />
                                        <h2 className="text-gold font-serif text-xl tracking-widest uppercase italic underline underline-offset-8 decoration-gold/20">
                                            {month}
                                        </h2>
                                    </div>

                                    <div className="glass-panel border border-gold/10 overflow-hidden shadow-2xl">
                                        <table className="w-full text-left">
                                            <thead className="bg-gold/5 border-b border-gold/10 text-[9px] font-black text-gold/60 uppercase tracking-[0.3em]">
                                                <tr>
                                                    <th className="p-5">Date</th>
                                                    <th className="p-5">Description</th>
                                                    <th className="p-5 text-center">Method</th>
                                                    <th className="p-5 text-right">Amount</th>
                                                    {user.role === 'Owner' && <th className="p-5 text-right">Action</th>}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {groupedExpenses[month].map(item => (
                                                    <tr key={item._id} className="hover:bg-white/5 transition-colors group">
                                                        <td className="p-5 text-[11px] text-white/50 font-bold font-mono italic">{item.businessDate}</td>
                                                        <td className="p-5">
                                                            <div className="text-white text-sm font-bold tracking-widest uppercase">{item.expenseName}</div>
                                                            <div className="text-white/20 text-[9px] mt-1 font-bold uppercase tracking-tighter italic">{item.recordedBy}</div>
                                                        </td>
                                                        <td className="p-5 text-center">
                                                            <span className="text-white/40 text-[9px] font-black uppercase tracking-widest border border-white/5 px-2 py-1">
                                                                {item.paymentMethod}
                                                            </span>
                                                        </td>
                                                        <td className="p-5 text-right">
                                                            <span className="text-gold text-lg font-black tracking-widest font-serif">
                                                                Rs {item.amount.toLocaleString()}
                                                            </span>
                                                        </td>
                                                        {user.role === 'Owner' && (
                                                            <td className="p-5 text-right">
                                                                <button onClick={() => handleDelete(item._id)} className="text-red-900/40 hover:text-red-500 transition-all">
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))}
                                                <tr className="bg-gold/5">
                                                    <td colSpan="3" className="p-5 text-[10px] text-white/40 font-black uppercase tracking-widest italic">Total Monthly Outflow</td>
                                                    <td className="p-5 text-right">
                                                        <span className="text-white text-xl font-black tracking-widest border-t border-gold/40 pt-1">
                                                            Rs {groupedExpenses[month].reduce((sum, i) => sum + i.amount, 0).toLocaleString()}
                                                        </span>
                                                    </td>
                                                    {user.role === 'Owner' && <td></td>}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-32 text-center text-white/10 uppercase tracking-[0.8em] text-xs font-black">Vault Empty</div>
                        )}
                    </div>
                ) : (
                    // --- FORM: EXPENSE ENTRY ---
                    <div className="max-w-2xl mx-auto animate-fade-up">
                        <button onClick={() => setShowForm(false)} className="text-gold/50 hover:text-gold flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] mb-8 transition-all">
                            <ArrowLeft size={14} /> Back to Ledger
                        </button>

                        <div className="glass-panel p-8 md:p-14 border border-gold/10 shadow-2xl relative">
                            <div className="text-center mb-12">
                                <h1 className="text-white text-3xl font-serif font-bold tracking-[0.2em] uppercase leading-none italic">Secure</h1>
                                <h1 className="text-gold text-4xl font-serif font-bold tracking-[0.3em] uppercase leading-none mt-2 italic">Expense</h1>
                                <div className="w-16 h-[1px] bg-gold/30 mx-auto mt-6"></div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                {user.role === 'Owner' && (
                                    <div className="p-6 bg-gold/5 border border-gold/10 space-y-4 mb-4 rounded-sm">
                                        <div className="flex flex-col md:flex-row justify-between gap-4">
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <input type="checkbox" checked={isHistorical} onChange={() => setIsHistorical(!isHistorical)} className="accent-gold w-4 h-4" />
                                                <span className="text-gold/80 text-[10px] font-black uppercase tracking-widest">Backdate Entry</span>
                                            </label>
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <input type="checkbox" checked={formData.isMonthly} onChange={(e) => setFormData({ ...formData, isMonthly: e.target.checked })} className="accent-gold w-4 h-4" />
                                                <span className="text-gold/80 text-[10px] font-black uppercase tracking-widest">Monthly Bulk</span>
                                            </label>
                                        </div>
                                        {isHistorical && (
                                            <input
                                                type={formData.isMonthly ? "month" : "date"}
                                                required
                                                value={formData.customDate}
                                                onChange={(e) => setFormData({ ...formData, customDate: e.target.value })}
                                                className="w-full bg-black border border-gold/20 text-gold text-xs p-3 outline-none focus:border-gold transition-all font-bold uppercase"
                                            />
                                        )}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="relative group">
                                        <label className="text-gold/60 text-[10px] font-bold tracking-widest mb-3 block uppercase">Item Description</label>
                                        <input
                                            type="text"
                                            placeholder="E.G. UTILITIES"
                                            required
                                            value={formData.expenseName}
                                            onChange={(e) => setFormData({ ...formData, expenseName: e.target.value })}
                                            className="w-full bg-[#111] border border-white/5 py-4 px-4 text-white outline-none focus:border-gold/50 text-sm tracking-widest uppercase font-semibold"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <label className="text-gold/60 text-[10px] font-bold tracking-widest mb-3 block uppercase">Amount (Rs)</label>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            required
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            className="w-full bg-[#111] border border-white/5 py-4 px-4 text-white outline-none focus:border-gold/50 text-sm tracking-widest font-semibold"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="relative group">
                                        <label className="text-gold/60 text-[10px] font-bold tracking-widest mb-3 block uppercase">Payment Method</label>
                                        <select
                                            value={formData.paymentMethod}
                                            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                                            className="w-full bg-[#111] border border-white/5 py-4 px-4 text-white outline-none focus:border-gold/50 text-[10px] font-bold uppercase tracking-widest appearance-none"
                                        >
                                            <option value="Cash">CASH</option>
                                            <option value="Bank Transfer">BANK TRANSFER</option>
                                        </select>
                                    </div>
                                    <div className="relative group">
                                        <label className="text-gold/60 text-[10px] font-bold tracking-widest mb-3 block uppercase">Signature</label>
                                        <input
                                            type="text"
                                            required
                                            disabled={user.role === 'Owner'}
                                            value={formData.recordedBy}
                                            onChange={(e) => setFormData({ ...formData, recordedBy: e.target.value })}
                                            className={`w-full bg-[#111] border border-white/5 py-4 px-4 text-white outline-none focus:border-gold/50 text-sm tracking-widest uppercase font-semibold ${user.role === 'Owner' ? 'opacity-50 border-gold/20 cursor-not-allowed' : ''}`}
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="w-full bg-gold hover:bg-white text-black font-black py-5 tracking-[0.4em] text-[11px] uppercase transition-all shadow-xl flex items-center justify-center gap-2">
                                    Verify & Secure <ChevronRight size={16} />
                                </button>
                            </form>

                            {message.text && (
                                <div className={`mt-10 text-center text-[10px] font-bold uppercase tracking-[0.2em] animate-pulse ${message.isError ? 'text-red-500' : 'text-gold'}`}>
                                    {message.text}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExpenseList;