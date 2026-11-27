import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight } from 'lucide-react';
import InteractiveCard from '../components/ui/InteractiveCard';
import { LoadingSkeleton, EmptyState } from '../components/common/StateFeedback';
import { portfolioService } from '../services/portfolioService';
import { usePageMeta } from '../hooks/usePageMeta';

export default function ProjectsPage() {
    usePageMeta({
        title: 'Projects & Engineering Case Studies',
        description: 'Selected full-stack web applications, database architectures, and IoT hardware prototypes.',
    });

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('ALL');

    useEffect(() => {
        let isMounted = true;

        const fetchProjects = async () => {
            setLoading(true);
            setError(false);
            try {
                const res = await portfolioService.getProjects();
                const list = Array.isArray(res) ? res : res?.projects || res?.data || [];
                if (isMounted) setProjects(list);
            } catch {
                if (isMounted) setError(true);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchProjects();
        return () => {
            isMounted = false;
        };
    }, []);

    const categories = useMemo(() => {
        const names = projects
            .map((p) => (typeof p.category === 'object' ? p.category?.name : p.category))
            .filter(Boolean);
        return ['ALL', ...Array.from(new Set(names))];
    }, [projects]);

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const catName =
                typeof project.category === 'object' ? project.category?.name : project.category;
            const matchesCategory = selectedCategory === 'ALL' || catName === selectedCategory;

            const query = searchQuery.trim().toLowerCase();
            if (!query) return matchesCategory;

            const inTitle = project.title?.toLowerCase().includes(query);
            const inDesc = project.shortDescription?.toLowerCase().includes(query);
            const inTech = project.technologies?.some((t) => t.toLowerCase().includes(query));

            return matchesCategory && (inTitle || inDesc || inTech);
        });
    }, [projects, selectedCategory, searchQuery]);

    return (
        <section className="editorial-container py-12 sm:py-20 text-[#F2F0EA]">
            {/* HEADER */}
            <header className="border-b border-[#F2F0EA]/15 pb-8 mb-10">
                <p className="font-mono text-xs uppercase tracking-widest text-[#657568] mb-3">
                    Engineering Archive / Case Studies
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#F2F0EA]">
                    Projects &amp; Technical Systems
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#F2F0EA]/70 max-w-2xl leading-relaxed">
                    Full-stack web platforms, RESTful backend architectures, and microcontroller-based
                    IoT prototypes engineered for reliability and clarity.
                </p>
            </header>

            {/* FILTER & SEARCH CONTROLS */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div className="flex flex-wrap items-center gap-2">
                    {categories.map((cat) => {
                        const active = selectedCategory === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedCategory(cat)}
                                className={`btn-tactile px-4 py-2 text-xs font-mono uppercase tracking-wider border transition-colors ${active
                                    ? 'bg-[#F2F0EA] text-[#17191C] border-[#F2F0EA] font-semibold'
                                    : 'bg-[#F2F0EA]/[0.03] text-[#F2F0EA]/70 border-[#F2F0EA]/20 hover:border-[#657568] hover:text-[#F2F0EA]'
                                    }`}
                            >
                                {cat === 'ALL' ? 'All Systems' : cat}
                            </button>
                        );
                    })}
                </div>

                <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 text-[#F2F0EA]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search project or stack..."
                        className="w-full pl-10 pr-4 py-2 bg-[#F2F0EA]/[0.04] border border-[#F2F0EA]/20 text-xs font-mono text-[#F2F0EA] placeholder:text-[#F2F0EA]/40 focus:outline-none focus:border-[#657568]"
                    />
                </div>
            </div>

            {/* CONTENT STATES */}
            {loading ? (
                <LoadingSkeleton count={3} theme="dark" />
            ) : error ? (
                <EmptyState
                    title="Unable to load projects"
                    description="The server did not respond in time. Please refresh the page to retry."
                    theme="dark"
                />
            ) : filteredProjects.length === 0 ? (
                <EmptyState
                    title="No matching projects found"
                    description="Try adjusting your category filter or search keywords."
                    theme="dark"
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {filteredProjects.map((project, index) => {
                        const categoryLabel =
                            typeof project.category === 'object'
                                ? project.category?.name
                                : project.category;

                        return (
                            <InteractiveCard key={project._id} theme="dark" index={index}>
                                <Link
                                    to={`/projects/${project.slug}`}
                                    className="flex flex-col h-full"
                                >
                                    <div className="aspect-video overflow-hidden border-b border-[#F2F0EA]/15 bg-[#121417]">
                                        <img
                                            src={project.coverImage?.url}
                                            alt={project.title}
                                            loading="lazy"
                                            className="w-full h-full object-cover card-thumbnail"
                                        />
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider text-[#657568] mb-2.5">
                                                <span>
                                                    {categoryLabel}
                                                    {project.year ? ` • ${project.year}` : ''}
                                                </span>
                                                <ArrowUpRight className="w-4 h-4 shrink-0 text-[#F2F0EA]/60 group-hover:text-[#657568] card-arrow" />
                                            </div>

                                            <h2 className="font-display text-xl font-bold leading-snug text-[#F2F0EA] group-hover:text-[#657568] transition-colors">
                                                {project.title}
                                            </h2>

                                            <p className="mt-2.5 text-sm text-[#F2F0EA]/70 line-clamp-2 leading-relaxed">
                                                {project.shortDescription}
                                            </p>
                                        </div>

                                        {project.technologies?.length > 0 && (
                                            <div className="mt-5 pt-4 border-t border-[#F2F0EA]/10 flex flex-wrap gap-1.5">
                                                {project.technologies.slice(0, 4).map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="font-mono text-[11px] px-2.5 py-0.5 border border-[#F2F0EA]/15 bg-[#17191C]/80 text-[#F2F0EA]/75"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            </InteractiveCard>
                        );
                    })}
                </div>
            )}
        </section>
    );
}