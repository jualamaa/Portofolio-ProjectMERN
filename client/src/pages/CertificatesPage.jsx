import { useState, useEffect, useMemo } from 'react';
import { Search, Maximize2, ExternalLink } from 'lucide-react';
import InteractiveCard from '../components/ui/InteractiveCard';
import ModalLightbox from '../components/ui/ModalLightbox';
import { LoadingSkeleton, EmptyState } from '../components/common/StateFeedback';
import { portfolioService } from '../services/portfolioService';
import { usePageMeta } from '../hooks/usePageMeta';

export default function CertificatesPage() {
    usePageMeta({
        title: 'Certificates & Technical Accreditations',
        description: 'Formal coursework completions, infrastructure training, and software development credentials.',
    });

    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [selectedYear, setSelectedYear] = useState('ALL');
    const [selectedCert, setSelectedCert] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const fetchCertificates = async () => {
            setLoading(true);
            setError(false);
            try {
                const res = await portfolioService.getCertificates();
                const list = Array.isArray(res) ? res : res?.certificates || res?.data || [];
                if (isMounted) setCertificates(list);
            } catch {
                if (isMounted) setError(true);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchCertificates();
        return () => {
            isMounted = false;
        };
    }, []);

    const categories = useMemo(() => {
        const names = certificates
            .map((c) => (typeof c.category === 'object' ? c.category?.name : c.category))
            .filter(Boolean);
        return ['ALL', ...Array.from(new Set(names))];
    }, [certificates]);

    const years = useMemo(() => {
        const yearList = certificates
            .map((c) => c.year || (c.issueDate ? new Date(c.issueDate).getFullYear() : null))
            .filter(Boolean)
            .map(String);
        return ['ALL', ...Array.from(new Set(yearList)).sort((a, b) => Number(b) - Number(a))];
    }, [certificates]);

    const filteredCertificates = useMemo(() => {
        return certificates.filter((cert) => {
            const catName =
                typeof cert.category === 'object' ? cert.category?.name : cert.category;
            const certYear = String(
                cert.year || (cert.issueDate ? new Date(cert.issueDate).getFullYear() : '')
            );

            const matchesCategory = selectedCategory === 'ALL' || catName === selectedCategory;
            const matchesYear = selectedYear === 'ALL' || certYear === selectedYear;

            const query = searchQuery.trim().toLowerCase();
            if (!query) return matchesCategory && matchesYear;

            const inTitle = cert.title?.toLowerCase().includes(query);
            const inIssuer = cert.issuer?.toLowerCase().includes(query);

            return matchesCategory && matchesYear && (inTitle || inIssuer);
        });
    }, [certificates, selectedCategory, selectedYear, searchQuery]);

    const getCertImage = (cert) =>
        cert?.image?.url || cert?.certificateImage?.url || cert?.coverImage?.url || '';

    return (
        <section className="editorial-container py-12 sm:py-20">
            {/* HEADER */}
            <header className="border-b border-[#242629]/15 pb-8 mb-10">
                <p className="font-mono text-xs uppercase tracking-widest text-[#657568] mb-3">
                    Credentials / Verified Learning
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] max-w-3xl">
                    Certificates &amp; Technical Accreditations
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#242629]/80 max-w-2xl leading-relaxed">
                    Formal coursework completions, infrastructure training, and software development
                    credentials.
                </p>
            </header>

            {/* SEARCH & DROPDOWN FILTERS */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-10">
                <div className="relative md:col-span-6">
                    <Search className="w-4 h-4 text-[#242629]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search certificate title or issuer..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white/60 border border-[#242629]/20 text-xs font-mono text-[#17191C] placeholder:text-[#242629]/45 focus:outline-none focus:border-[#657568]"
                    />
                </div>

                <div className="md:col-span-3">
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        aria-label="Filter by category"
                        className="w-full px-3.5 py-2.5 bg-white/60 border border-[#242629]/20 text-xs font-mono text-[#17191C] focus:outline-none focus:border-[#657568]"
                    >
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat === 'ALL' ? 'All Categories' : cat}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="md:col-span-3">
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        aria-label="Filter by year"
                        className="w-full px-3.5 py-2.5 bg-white/60 border border-[#242629]/20 text-xs font-mono text-[#17191C] focus:outline-none focus:border-[#657568]"
                    >
                        {years.map((yr) => (
                            <option key={yr} value={yr}>
                                {yr === 'ALL' ? 'All Years' : yr}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* CONTENT STATES */}
            {loading ? (
                <LoadingSkeleton count={3} theme="light" />
            ) : error ? (
                <EmptyState
                    title="Unable to load certificates"
                    description="The server did not respond in time. Please refresh the page to retry."
                    theme="light"
                />
            ) : filteredCertificates.length === 0 ? (
                <EmptyState
                    title="No matching certificates found"
                    description="Try clearing your search query or selecting another category or year."
                    theme="light"
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {filteredCertificates.map((cert, index) => {
                        const categoryLabel =
                            typeof cert.category === 'object'
                                ? cert.category?.name
                                : cert.category;
                        const certYear =
                            cert.year ||
                            (cert.issueDate ? new Date(cert.issueDate).getFullYear() : '');

                        return (
                            <InteractiveCard
                                key={cert._id}
                                index={index}
                                onClick={() => setSelectedCert(cert)}
                                className="cursor-pointer"
                            >
                                <div className="flex flex-col h-full">
                                    <div className="relative aspect-[4/3] overflow-hidden border-b border-[#242629]/15 bg-white">
                                        <img
                                            src={getCertImage(cert)}
                                            alt={cert.title}
                                            loading="lazy"
                                            className="w-full h-full object-cover card-thumbnail"
                                        />
                                        <span className="absolute bottom-3 right-3 bg-[#17191C]/85 text-[#F2F0EA] p-2">
                                            <Maximize2 className="w-3.5 h-3.5 card-arrow" />
                                        </span>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider text-[#657568] mb-2">
                                                <span className="truncate">{cert.issuer}</span>
                                                {certYear && <span>{certYear}</span>}
                                            </div>

                                            <h2 className="font-display text-lg font-bold leading-snug group-hover:text-[#657568] transition-colors">
                                                {cert.title}
                                            </h2>
                                        </div>

                                        {categoryLabel && (
                                            <div className="mt-5 pt-3.5 border-t border-[#242629]/10 flex items-center justify-between text-[11px] font-mono text-[#242629]/70">
                                                <span>{categoryLabel}</span>
                                                <span className="uppercase tracking-wider text-[#657568]">
                                                    Inspect
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </InteractiveCard>
                        );
                    })}
                </div>
            )}

            {/* CERTIFICATE PREVIEW LIGHTBOX */}
            <ModalLightbox
                isOpen={Boolean(selectedCert)}
                onClose={() => setSelectedCert(null)}
                title={selectedCert?.title || 'Certificate Preview'}
                subtitle={selectedCert?.issuer || 'Verified Credential'}
            >
                {selectedCert && (
                    <div className="space-y-4">
                        <img
                            src={getCertImage(selectedCert)}
                            alt={selectedCert.title}
                            className="w-full max-h-[62vh] object-contain mx-auto border border-[#242629]/15 bg-white"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#242629]/15 text-xs font-mono">
                            <div className="space-y-1 text-[#242629]/80">
                                {selectedCert.credentialId && (
                                    <p>CREDENTIAL ID: {selectedCert.credentialId}</p>
                                )}
                                {selectedCert.year && <p>ISSUED: {selectedCert.year}</p>}
                            </div>

                            {selectedCert.credentialUrl && (
                                <a
                                    href={selectedCert.credentialUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn-tactile inline-flex items-center gap-2 bg-[#17191C] text-[#F2F0EA] px-4 py-2.5 uppercase tracking-wider hover:bg-[#657568] transition-colors"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Verify Credential</span>
                                </a>
                            )}
                        </div>
                    </div>
                )}
            </ModalLightbox>
        </section>
    );
}