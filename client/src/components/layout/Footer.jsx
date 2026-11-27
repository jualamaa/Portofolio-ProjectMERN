import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, ArrowUp, Lock } from 'lucide-react';
import { portfolioService } from '../../services/portfolioService';

export default function Footer() {
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        let isMounted = true;
        portfolioService
            .getProfile()
            .then((data) => {
                if (isMounted) setProfile(data);
            })
            .catch(() => { });
        return () => {
            isMounted = false;
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const githubUrl =
        profile?.socialLinks?.github || profile?.github || 'https://github.com';
    const linkedinUrl =
        profile?.socialLinks?.linkedin || profile?.linkedin || 'https://linkedin.com';
    const publicEmail =
        profile?.email || 'yosephekarunio@gmail.com';

    const navLinks = [
        { label: 'Home', to: '/' },
        { label: 'About', to: '/about' },
        { label: 'Certificates', to: '/certificates' },
        { label: 'Projects', to: '/projects' },
        { label: 'Contact', to: '/contact' },
        { label: 'Playground', to: '/playground' },
    ];

    return (
        <footer className="border-t border-[#D9D4C9]/15 bg-[#17191C] text-[#F2F0EA]">
            <div className="editorial-container py-16">
                {/* TOP 3-COLUMN GRID */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-12">
                    {/* Kolom Kiri (6 kolom) */}
                    <div className="md:col-span-6 space-y-4">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#F2F0EA]"
                        >
                            <span>JOSEPH</span>
                            <span className="w-1.5 h-1.5 bg-[#657568]" />
                        </Link>
                        <p className="text-sm text-[#A5A39D] max-w-sm leading-relaxed">
                            Fullstack web applications, structured database architectures, and
                            hardware-integrated digital solutions.
                        </p>
                    </div>

                    {/* Kolom Tengah: Navigation (3 kolom) */}
                    <div className="md:col-span-3 space-y-4">
                        <h3 className="font-mono text-xs uppercase tracking-widest text-[#A5A39D]">
                            Navigation
                        </h3>
                        <ul className="space-y-2.5 text-sm text-[#D9D4C9]/80">
                            {navLinks.map((item) => (
                                <li key={item.to}>
                                    <Link
                                        to={item.to}
                                        className="hover:text-[#F2F0EA] transition-colors"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Kolom Kanan: Connect (3 kolom) */}
                    <div className="md:col-span-3 space-y-4">
                        <h3 className="font-mono text-xs uppercase tracking-widest text-[#A5A39D]">
                            Connect
                        </h3>
                        <div className="flex items-center gap-3">
                            <a
                                href={githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GitHub"
                                className="btn-tactile w-10 h-10 border border-[#D9D4C9]/20 flex items-center justify-center text-[#F2F0EA]/80 hover:border-[#657568] hover:text-[#657568] transition-colors"
                            >
                                <Github className="w-4 h-4" />
                            </a>
                            <a
                                href={linkedinUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="LinkedIn"
                                className="btn-tactile w-10 h-10 border border-[#D9D4C9]/20 flex items-center justify-center text-[#F2F0EA]/80 hover:border-[#657568] hover:text-[#657568] transition-colors"
                            >
                                <Linkedin className="w-4 h-4" />
                            </a>
                            <a
                                href={`mailto:${publicEmail}`}
                                aria-label="Email"
                                className="btn-tactile w-10 h-10 border border-[#D9D4C9]/20 flex items-center justify-center text-[#F2F0EA]/80 hover:border-[#657568] hover:text-[#657568] transition-colors"
                            >
                                <Mail className="w-4 h-4" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* BOTTOM BAR */}
                <div className="pt-8 border-t border-[#D9D4C9]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#A5A39D]">
                    <div className="flex items-center gap-3">
                        <span>© {new Date().getFullYear()} JOSEPH — All rights reserved.</span>
                        <Link
                            to="/admin"
                            aria-label="Admin Console"
                            className="text-[#A5A39D]/40 hover:text-[#657568] transition-colors"
                        >
                            <Lock className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="inline-flex items-center gap-1.5 uppercase tracking-widest text-[#A5A39D] hover:text-[#F2F0EA] transition-colors"
                    >
                        <span>Back to top</span>
                        <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </footer>
    );
}