import React, { useState } from 'react';
import { searchFighters, allFighters } from '@/lib/ufcModel';
import upcoming from '@/data/ufc_upcoming.json';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, User, Sun, Moon, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/SupabaseAuthContext'; // Corrected import
import { useToast } from '@/components/ui/use-toast';
import { Link, useNavigate } from 'react-router-dom';
import { OWNER } from '@/config/owner';
import { tt, setLang, LANG } from '@/i18n/tt';

const TopBar = () => {
    const { t, i18n } = useTranslation();
    const { theme, setTheme } = useTheme();
    const { user, signOut } = useAuth(); // Using the exported useAuth hook
    const { toast } = useToast();
    const navigate = useNavigate();
    const [q, setQ] = useState('');
    const results = searchFighters(q, 8);
    const openFighter = (f) => {
        // Rival: el de su próximo combate anunciado, o el mejor Elo de su división
        let rival = null;
        for (const e of upcoming) for (const x of e.fights) {
            if (x.a_id === f.id) rival = x.b_id; else if (x.b_id === f.id) rival = x.a_id;
        }
        if (!rival) rival = allFighters.filter(o => o.weight_class === f.weight_class && o.id !== f.id && o.active).sort((a, b) => b.elo - a.elo)[0]?.id;
        setQ('');
        navigate(`/ufc?a=${f.id}${rival ? `&b=${rival}` : ''}`);
    };

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };
    
    const handleLogout = async () => {
        await signOut();
        toast({ title: tt("Sesión cerrada") });
    };

    const handleNotImplemented = () => {
        toast({
            title: "🚧 Feature In Progress",
            description: "This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
        });
    }

    return (
        <header className="relative z-40 flex items-center justify-between h-16 px-4 md:px-8 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800 flex-shrink-0">
            {/* Search Bar */}
            <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) openFighter(results[0]); }}
                    placeholder={tt("Buscar luchador UFC…")}
                    className="bg-slate-800 border-slate-700 rounded-full pl-10 pr-4 w-64 lg:w-96 text-white"
                />
                {results.length > 0 && (
                    <div className="absolute z-50 mt-1 w-full rounded-lg bg-slate-900 border border-slate-700 shadow-xl overflow-hidden">
                        {results.map(f => (
                            <button key={f.id} onClick={() => openFighter(f)} className="block w-full text-left px-4 py-2 text-sm hover:bg-slate-800">
                                <span className="text-white">{f.name}</span> <span className="text-slate-500">· {f.weight_class} · {f.record} · Elo {f.elo}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Mobile search icon */}
            <Button variant="ghost" size="icon" className="md:hidden text-slate-300">
                <Search className="w-5 h-5" />
            </Button>

            {/* Right side icons and profile */}
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-300">
                            <Languages className="w-5 h-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700 text-white">
                        <DropdownMenuItem onClick={() => setLang('en')} className="focus:bg-red-600/50">English</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLang('es')} className="focus:bg-red-600/50">Español</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="text-slate-300">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={theme}
                            initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
                            animate={{ opacity: 1, rotate: 0, scale: 1 }}
                            exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
                            transition={{ duration: 0.2 }}
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </motion.div>
                    </AnimatePresence>
                </Button>

                <Link to="/alerts">
                    <Button variant="ghost" size="icon" className="text-slate-300">
                        <Bell className="w-5 h-5" />
                    </Button>
                </Link>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                            <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center">
                                {user?.user_metadata?.avatar_url ? (
                                    <img src={user.user_metadata.avatar_url} alt="avatar" className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    <User className="h-5 w-5 text-white" />
                                )}
                            </div>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-slate-900 border-slate-700 text-white" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">{user?.user_metadata?.username || (() => { try { return JSON.parse(localStorage.getItem('trazops_profile'))?.name || OWNER.name; } catch { return OWNER.name; } })()}</p>
                                <p className="text-xs leading-none text-slate-400">
                                    {user ? user.email : OWNER.email}
                                </p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-slate-700"/>
                        <DropdownMenuItem asChild className="focus:bg-red-600/50 cursor-pointer">
                           <Link to="/settings">{tt("Perfil y ajustes")}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="focus:bg-red-600/50 cursor-pointer">
                           <Link to="/api-keys">API Keys</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-slate-700"/>
                        <DropdownMenuItem onClick={handleLogout} className="focus:bg-red-600/50 cursor-pointer">{tt("Cerrar sesión")}</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
};

export default TopBar;