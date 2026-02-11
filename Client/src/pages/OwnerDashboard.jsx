import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    TrendingUp, Wallet, Activity, Scale,
    Calendar, BarChart3, ChevronRight
} from 'lucide-react';
import {
    XAxis, YAxis, Tooltip, ResponsiveContainer,
    AreaChart, Area, BarChart, Bar, LineChart, Line,
    CartesianGrid, Legend, ReferenceLine
} from 'recharts';

const OwnerDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [reportMonth, setReportMonth] = useState(new Date().toISOString().slice(0, 7));

    // Data States
    const [dailyData, setDailyData] = useState([]);
    const [momData, setMomData] = useState([]);
    const [metrics, setMetrics] = useState({ sales: 0, expenses: 0 });

    const fetchDashboardData = async (month) => {
        try {
            setLoading(true);
            const [salesRes, expRes] = await Promise.all([
                axios.get('https://cravin-management-1.onrender.com/api/sales/ledger/all', { headers: { username: user.username, password: user.password } }),
                axios.get('https://cravin-management-1.onrender.com/api/expenses/all', { headers: { username: user.username, password: user.password } })
            ]);

            // 1. Process Daily Data for Selected Month
            const dailyMap = {};
            let cumulativeSales = 0;
            let cumulativeExp = 0;

            const [year, monthNum] = month.split('-');
            const daysInMonth = new Date(year, monthNum, 0).getDate();

            for (let i = 1; i <= daysInMonth; i++) {
                const dayStr = `${month}-${String(i).padStart(2, '0')}`;
                dailyMap[dayStr] = { day: i, sales: 0, expenses: 0 };
            }

            salesRes.data.forEach(s => { if (dailyMap[s.businessDate]) dailyMap[s.businessDate].sales += s.totalSales; });
            expRes.data.forEach(e => { if (dailyMap[e.businessDate]) dailyMap[e.businessDate].expenses += e.amount; });

            const processedDaily = Object.keys(dailyMap).sort().map(date => {
                cumulativeSales += dailyMap[date].sales;
                cumulativeExp += dailyMap[date].expenses;
                return { ...dailyMap[date], cumSales: cumulativeSales, cumExp: cumulativeExp };
            });

            // 2. Process Month-over-Month
            const momMap = {};
            salesRes.data.forEach(s => {
                const m = s.businessDate.slice(0, 7);
                if (!momMap[m]) momMap[m] = { month: m, sales: 0, expenses: 0 };
                momMap[m].sales += s.totalSales;
            });
            expRes.data.forEach(e => {
                const m = e.businessDate.slice(0, 7);
                if (!momMap[m]) momMap[m] = { month: m, sales: 0, expenses: 0 };
                momMap[m].expenses += e.amount;
            });

            setDailyData(processedDaily);
            setMomData(Object.values(momMap).sort((a, b) => a.month.localeCompare(b.month)));
            setMetrics({
                sales: momMap[month]?.sales || 0,
                expenses: momMap[month]?.expenses || 0
            });

            setLoading(false);
        } catch (err) {
            console.error("Historical Sync Failed:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        document.title = `Intelligence - ${reportMonth} | Cravin' Buns`;
        fetchDashboardData(reportMonth);
    }, [user, reportMonth]);

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="text-gold animate-pulse tracking-[0.4em] font-black italic uppercase">Accessing Historical Vault...</div>
        </div>
    );

    const netProfit = metrics.sales - metrics.expenses;

    return (
        <div className="min-h-screen bg-black pt-28 pb-12 px-6 relative">
            <div className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>

            <div className="relative z-10 max-w-7xl mx-auto animate-fade-up">

                {/* Header with Month Selector */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
                    <div>
                        <h1 className="text-white text-3xl font-serif font-bold tracking-[0.2em] uppercase italic">Business</h1>
                        <h1 className="text-gold text-4xl font-serif font-bold tracking-[0.3em] uppercase mt-2 italic">Intelligence</h1>
                    </div>

                    <div className="flex flex-col gap-3 min-w-[200px]">
                        <label className="text-gold/40 text-[9px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                            <Calendar size={12} /> Fiscal Period
                        </label>
                        <input
                            type="month"
                            value={reportMonth}
                            onChange={(e) => setReportMonth(e.target.value)}
                            className="bg-black border border-gold/20 text-gold text-xs p-3 outline-none focus:border-gold transition-all uppercase font-bold"
                        />
                    </div>
                </div>

                {/* Metric Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    <div className="glass-panel p-8 border border-gold/10">
                        <h4 className="text-gold/60 text-[10px] font-black tracking-widest uppercase mb-4">Month Revenue</h4>
                        <p className="text-white text-4xl font-serif font-bold italic">Rs {metrics.sales.toLocaleString()}</p>
                    </div>
                    <div className="glass-panel p-8 border border-gold/10">
                        <h4 className="text-gold/60 text-[10px] font-black tracking-widest uppercase mb-4">Month Burn Rate</h4>
                        <p className="text-white/60 text-4xl font-serif font-bold italic text-red-500/80">Rs {metrics.expenses.toLocaleString()}</p>
                    </div>
                    <div className="glass-panel p-8 border border-gold/10">
                        <h4 className="text-gold/60 text-[10px] font-black tracking-widest uppercase mb-4">Estimated Profit</h4>
                        <p className={`text-4xl font-serif font-bold italic ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            Rs {netProfit.toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* 1. Monthly Sales Trend (Line Chart) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <div className="glass-panel p-8 border border-gold/10">
                        <div className="flex items-center gap-3 mb-8">
                            <Activity size={18} className="text-gold" />
                            <h4 className="text-white text-[11px] font-black tracking-[0.3em] uppercase">Daily Sales Peak Flow</h4>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                                <XAxis dataKey="day" stroke="#444" fontSize={10} />
                                <YAxis stroke="#444" fontSize={10} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #c59d5f33' }} />
                                <Line type="monotone" dataKey="sales" stroke="#c59d5f" strokeWidth={3} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* 3. Sales vs Expenses (Grouped Bar) */}
                    <div className="glass-panel p-8 border border-gold/10">
                        <div className="flex items-center gap-3 mb-8">
                            <Scale size={18} className="text-gold" />
                            <h4 className="text-white text-[11px] font-black tracking-[0.3em] uppercase">Daily Sales vs Burn Rate</h4>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                                <XAxis dataKey="day" stroke="#444" fontSize={10} />
                                <YAxis stroke="#444" fontSize={10} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #c59d5f33' }} />
                                <Bar dataKey="sales" fill="#c59d5f" />
                                <Bar dataKey="expenses" fill="#ff444466" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 4. Breakeven Analysis (Cumulative Area) */}
                <div className="glass-panel p-8 border border-gold/10 bg-gold/[0.02] mb-8">
                    <div className="flex items-center gap-3 mb-8">
                        <TrendingUp size={24} className="text-gold" />
                        <div>
                            <h4 className="text-white text-[12px] font-black tracking-[0.3em] uppercase italic">Breakeven Analysis</h4>
                            <p className="text-white/20 text-[9px] uppercase tracking-widest mt-1">Cross-over point detection</p>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={400}>
                        <AreaChart data={dailyData}>
                            <defs>
                                <linearGradient id="colorCum" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#c59d5f" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#c59d5f" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="day" stroke="#444" fontSize={10} />
                            <YAxis stroke="#444" fontSize={10} />
                            <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #c59d5f33' }} />
                            <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '10px', textTransform: 'uppercase' }} />
                            <Area name="Cumulative Sales" type="monotone" dataKey="cumSales" stroke="#c59d5f" fillOpacity={1} fill="url(#colorCum)" strokeWidth={4} />
                            <Area name="Cumulative Expenses" type="monotone" dataKey="cumExp" stroke="#ffffff40" fill="transparent" strokeDasharray="5 5" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* 5. Month-over-Month Summary */}
                <div className="glass-panel p-8 border border-gold/10">
                    <div className="flex items-center gap-3 mb-8">
                        <BarChart3 size={18} className="text-gold" />
                        <h4 className="text-white text-[11px] font-black tracking-[0.3em] uppercase font-serif italic">Month-over-Month Comparison</h4>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={momData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                            <XAxis dataKey="month" stroke="#444" fontSize={10} />
                            <YAxis stroke="#444" fontSize={10} />
                            <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #c59d5f33' }} />
                            <Bar name="Revenue" dataKey="sales" fill="#c59d5f" />
                            <Bar name="Expenses" dataKey="expenses" fill="#ffffff20" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

            </div>
        </div>
    );
};

export default OwnerDashboard;