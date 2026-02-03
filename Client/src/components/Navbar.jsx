import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Menu,
    X,
    LayoutDashboard,
    Receipt,
    PlusSquare,
    Settings as SettingsIcon,
    LogOut,
    BadgeDollarSign
} from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    if (!user) return null;

    const navLinks = [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} />, ownerOnly: true },
        { name: 'Sales', path: '/sales', icon: <BadgeDollarSign size={18} />, ownerOnly: false },
        { name: 'Vault', path: '/expenses', icon: <Receipt size={18} />, ownerOnly: false },
    ];

    const filteredLinks = navLinks.filter(link => !link.ownerOnly || user.role === 'Owner');

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleMenu = () => setIsOpen(!isOpen);

    return (
        <nav className="fixed top-0 left-0 w-full z-[100] bg-black/90 backdrop-blur-md border-b border-gold/10 px-6 py-4">
            <div className="max-w-7xl mx-auto flex justify-between items-center">

                {/* Branding */}
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-full border border-gold/50 overflow-hidden shadow-[0_0_15px_rgba(197,157,95,0.2)]">
                        <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-white font-serif font-bold tracking-[0.2em] uppercase text-sm group-hover:text-gold transition-colors">
                        Cravin' <span className="text-gold">Buns</span>
                    </span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden md:flex items-center gap-8">
                    {filteredLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`flex items-center gap-2 text-[10px] font-black tracking-[0.2em] uppercase transition-all ${location.pathname === link.path ? 'text-gold' : 'text-white/40 hover:text-white'
                                }`}
                        >
                            {link.icon}
                            {link.name}
                        </Link>
                    ))}
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-red-500/60 hover:text-red-500 text-[10px] font-black tracking-[0.2em] uppercase transition-all ml-4"
                    >
                        <LogOut size={18} />
                        Exit
                    </button>
                </div>

                {/* Mobile Toggle (The Three Lines) */}
                <button
                    onClick={toggleMenu}
                    className="md:hidden text-gold p-2 hover:bg-gold/10 transition-colors"
                >
                    {isOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Sidebar / Menu */}
            <div className={`
                absolute top-[73px] left-0 w-full bg-black border-b border-gold/20 transition-all duration-500 overflow-hidden md:hidden
                ${isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}
            `}>
                <div className="flex flex-col p-6 space-y-6">
                    {filteredLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className={`flex items-center gap-4 text-xs font-black tracking-[0.3em] uppercase py-2 ${location.pathname === link.path ? 'text-gold' : 'text-white/60'
                                }`}
                        >
                            <span className="text-gold/40">{link.icon}</span>
                            {link.name}
                        </Link>
                    ))}
                    <div className="pt-4 border-t border-white/5">
                        <button
                            onClick={() => { handleLogout(); setIsOpen(false); }}
                            className="flex items-center gap-4 text-red-500/80 text-xs font-black tracking-[0.3em] uppercase w-full py-2"
                        >
                            <LogOut size={18} />
                            Logout Session
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;