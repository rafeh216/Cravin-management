import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HARDCODED_USERS } from '../constants';
import { Lock, User, ChevronRight } from 'lucide-react';

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    // Set page metadata and Tab title
    useEffect(() => {
        document.title = "Admin Login | Cravin' Buns";
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        const foundUser = HARDCODED_USERS.find(
            (u) => u.username === username && u.password === password
        );

        if (foundUser) {
            login(foundUser);
            // UPDATED: First page after login is now the Dashboard
            navigate('/dashboard');
        } else {
            setError("Invalid credentials. Access denied.");
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#050505] relative overflow-hidden text-white font-sans selection:bg-gold selection:text-black">

            {/* Cinematic Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 blur-sm animate-slow-zoom"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-[#050505]/90 to-[#050505]"></div>
            </div>

            {/* Top Branding Section - Updated with Project Theme Colors */}
            <div className="relative z-10 text-center mb-8 animate-fade-up">
                <div className="relative inline-block mb-6">
                    <img
                        src="/logo.jpg"
                        alt="Logo"
                        className="w-24 h-24 rounded-full border-2 border-gold/50 mx-auto shadow-[0_0_40px_rgba(197,157,95,0.2)] object-cover"
                    />
                </div>
                {/* Unified Branding Typography */}
                <div className="flex flex-col items-center">
                    <h2 className="text-4xl font-serif font-bold text-white tracking-[0.25em] uppercase leading-none italic">
                        Cravin'
                    </h2>
                    <h2 className="text-xl font-serif font-bold text-gold tracking-[0.4em] uppercase leading-none mt-3 italic">
                        Buns
                    </h2>
                </div>
                <div className="w-16 h-[1px] bg-gold/30 mx-auto mt-6"></div>
            </div>

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-[440px] px-6 animate-fade-up delay-200">
                <form
                    onSubmit={handleLogin}
                    className="bg-[#0a0a0a] border border-white/5 p-10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-sm"
                >
                    {error && (
                        <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] text-center font-bold tracking-widest uppercase rounded">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Username */}
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-gold transition-colors">
                                <User size={18} />
                            </div>
                            <input
                                type="text"
                                placeholder="Username"
                                autoComplete="off"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-[#E8F0FE] border-none rounded-lg py-4 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-gold transition-all text-sm font-medium appearance-none"
                            />
                        </div>

                        {/* Password */}
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-gold transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-[#E8F0FE] border-none rounded-lg py-4 pl-12 pr-4 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-gold transition-all text-sm font-medium appearance-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full mt-8 bg-gold hover:bg-white text-black font-black uppercase tracking-[0.2em] py-4 rounded-lg transition-all duration-500 flex items-center justify-center gap-2 group active:scale-95 shadow-lg shadow-gold/10"
                    >
                        <span className="text-[11px]">LOGIN</span>
                        <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>

                <div className="mt-8 text-center space-y-4">
                    <p className="text-white/20 text-[10px] tracking-[0.4em] uppercase font-bold italic font-serif">
                        One Bite Endless Craving
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;