import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Terminal } from 'lucide-react';

const NAV_ITEMS = [
    { index: '01', label: 'Home', to: '/' },
    { index: '02', label: 'About', to: '/about' },
    { index: '03', label: 'Certificates', to: '/certificates' },
    { index: '04', label: 'Projects', to: '/projects' },
    { index: '05', label: 'Contact', to: '/contact' },
];

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();

    // Tentukan tema langsung berdasarkan rute aktif agar kontras selalu akurat
    const isDark = location.pathname === '/' || location.pathname === '/projects';

    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 12);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const headerSurface = isDark
        ? scrolled || isOpen
            ? 'bg-[#17191C] border-[#D9D4C9]/20 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.65)]'
            : 'bg-[#17191C] border-[#D9D4C9]/15'
        : scrolled || isOpen
            ? 'bg-[#F2F0EA] border-[#242629]/20 shadow-[0_8px_24px_-10px_rgba(23,25,28,0.14)]'
            : 'bg-[#F2F0EA] border-[#242629]/15';

    return (
        <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${headerSurface}`}>
            <div className="editorial-container h-16 sm:h-20 flex items-center justify-between">
                {/* BRAND WORDMARK */}
                <Link
                    to="/"
                    className={`group inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-extrabold tracking-tight transition-colors ${isDark ? 'text-[#F2F0EA]' : 'text-[#17191C]'
                        }`}
                >
                    <span>JOSEPH</span>
                    <span className="w-1.5 h-1.5 bg-[#657568] transition-transform duration-300 group-hover:scale-125" />
                </Link>

                {/* DESKTOP NAVIGATION */}
                <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            className={({ isActive }) =>
                                `group relative py-1 font-mono text-xs uppercase tracking-[0.18em] transition-colors duration-200 ${isActive
                                    ? isDark
                                        ? 'text-[#F2F0EA] font-semibold'
                                        : 'text-[#17191C] font-bold'
                                    : isDark
                                        ? 'text-[#A5A39D] hover:text-[#F2F0EA]'
                                        : 'text-[#242629]/70 hover:text-[#17191C]'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span>{item.label}</span>
                                    <span
                                        className={`absolute left-0 -bottom-0.5 h-[1.5px] bg-[#657568] transition-all duration-300 ease-out ${isActive ? 'w-full' : 'w-0 group-hover:w-full'
                                            }`}
                                    />
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* DESKTOP CTA BUTTON */}
                <div className="hidden md:flex items-center">
                    <Link
                        to="/contact"
                        className={`btn-tactile group inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-xs uppercase tracking-widest transition-colors duration-200 ${isDark
                                ? 'border-[#D9D4C9]/25 bg-transparent text-[#F2F0EA] hover:border-[#657568] hover:bg-[#657568] hover:text-[#F2F0EA]'
                                : 'border-[#17191C] bg-[#17191C] text-[#F2F0EA] hover:border-[#657568] hover:bg-[#657568] hover:text-[#F2F0EA]'
                            }`}
                    >
                        <span>Start a Talk</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                {/* MOBILE HAMBURGER BUTTON */}
                <button
                    type="button"
                    onClick={() => setIsOpen((prev) => !prev)}
                    aria-expanded={isOpen}
                    aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    className={`btn-tactile md:hidden w-10 h-10 border flex items-center justify-center transition-colors duration-200 ${isDark
                            ? isOpen
                                ? 'border-[#657568] bg-[#657568]/15 text-[#F2F0EA]'
                                : 'border-[#D9D4C9]/25 text-[#F2F0EA] hover:border-[#657568]'
                            : isOpen
                                ? 'border-[#657568] bg-[#657568]/15 text-[#17191C]'
                                : 'border-[#242629]/30 text-[#17191C] hover:border-[#657568]'
                        }`}
                >
                    <span className="relative w-4 h-4 flex items-center justify-center">
                        <Menu
                            className={`w-4 h-4 absolute transition-all duration-300 ${isOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
                                }`}
                        />
                        <X
                            className={`w-4 h-4 absolute transition-all duration-300 ${isOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
                                }`}
                        />
                    </span>
                </button>
            </div>

            {/* MOBILE DRAWER */}
            <div
                className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
            >
                <div className="overflow-hidden">
                    <div
                        className={`editorial-container pt-3 pb-7 border-t ${isDark
                                ? 'border-[#D9D4C9]/15 bg-[#17191C]'
                                : 'border-[#242629]/15 bg-[#F2F0EA]'
                            }`}
                    >
                        <nav
                            aria-label="Mobile Navigation"
                            className={`divide-y ${isDark ? 'divide-[#D9D4C9]/10' : 'divide-[#242629]/15'
                                }`}
                        >
                            {NAV_ITEMS.map((item, idx) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.to === '/'}
                                    style={{
                                        transitionDelay: isOpen ? `${idx * 45}ms` : '0ms',
                                    }}
                                    className={({ isActive }) =>
                                        `group flex items-center justify-between py-3.5 transition-all duration-300 ${isOpen ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                                        } ${isActive
                                            ? isDark
                                                ? 'text-[#F2F0EA]'
                                                : 'text-[#17191C]'
                                            : isDark
                                                ? 'text-[#A5A39D] hover:text-[#F2F0EA]'
                                                : 'text-[#242629]/70 hover:text-[#17191C]'
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <div className="flex items-center gap-3.5">
                                                <span
                                                    className={`w-0.5 h-4 transition-colors ${isActive
                                                            ? 'bg-[#657568]'
                                                            : 'bg-transparent group-hover:bg-[#657568]/50'
                                                        }`}
                                                />
                                                <span className="font-mono text-[11px] text-[#657568]">
                                                    {item.index}
                                                </span>
                                                <span
                                                    className={`font-mono text-xs uppercase tracking-[0.2em] ${isActive ? 'font-bold' : ''
                                                        }`}
                                                >
                                                    {item.label}
                                                </span>
                                            </div>

                                            <ArrowUpRight
                                                className={`w-3.5 h-3.5 transition-transform duration-300 ${isActive
                                                        ? 'text-[#657568]'
                                                        : isDark
                                                            ? 'text-[#A5A39D]/40 group-hover:text-[#F2F0EA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                                                            : 'text-[#242629]/45 group-hover:text-[#17191C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                                                    }`}
                                            />
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </nav>

                        {/* BOTTOM ACTION BAR */}
                        <div
                            className={`mt-5 pt-5 border-t flex flex-col gap-3 ${isDark ? 'border-[#D9D4C9]/15' : 'border-[#242629]/15'
                                }`}
                        >
                            <Link
                                to="/contact"
                                className={`btn-tactile w-full inline-flex items-center justify-center gap-2 py-3 font-mono text-xs font-semibold uppercase tracking-widest transition-colors ${isDark
                                        ? 'bg-[#F2F0EA] text-[#17191C] hover:bg-[#657568] hover:text-[#F2F0EA]'
                                        : 'bg-[#17191C] text-[#F2F0EA] hover:bg-[#657568] hover:text-[#F2F0EA]'
                                    }`}
                            >
                                <span>Start a Talk</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>

                            <div
                                className={`flex items-center justify-between pt-1 font-mono text-[11px] ${isDark ? 'text-[#A5A39D]' : 'text-[#242629]/75'
                                    }`}
                            >
                                <span className="inline-flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#657568] animate-pulse" />
                                    SYSTEM ONLINE
                                </span>
                                <Link
                                    to="/playground"
                                    className={`inline-flex items-center gap-1.5 text-[#657568] transition-colors ${isDark ? 'hover:text-[#F2F0EA]' : 'hover:text-[#17191C]'
                                        }`}
                                >
                                    <Terminal className="w-3 h-3" />
                                    <span>/playground</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}