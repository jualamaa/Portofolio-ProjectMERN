import { useRef, useState, useEffect } from 'react';

export default function InteractiveCard({
    children,
    className = '',
    theme = 'light',
    onClick,
    index = 0,
}) {
    const cardRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [hasEntered, setHasEntered] = useState(false);

    // Jeda berurutan per kolom (0ms, 90ms, 180ms) agar tiap baris muncul bergelombang
    const staggerDelay = (index % 3) * 90;

    useEffect(() => {
        const el = cardRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(el);
                }
            },
            {
                threshold: 0.08,
                rootMargin: '0px 0px -24px 0px',
            }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // Hapus transitionDelay setelah animasi masuk selesai agar efek hover tetap instan
    useEffect(() => {
        if (!isVisible) return;
        const timer = setTimeout(() => {
            setHasEntered(true);
        }, 650 + staggerDelay);

        return () => clearTimeout(timer);
    }, [isVisible, staggerDelay]);

    const handleMouseMove = (e) => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.setProperty('--mouse-x', `${x}px`);
        el.style.setProperty('--mouse-y', `${y}px`);
    };

    const isDark = theme === 'dark';

    const baseSurface = isDark
        ? 'border-[#F2F0EA]/15 bg-[#1D2024]/70 hover:border-[#657568]'
        : 'border-[#242629]/20 bg-white/40 hover:border-[#657568]';

    const spotlightGradient = isDark
        ? 'radial-gradient(420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(101, 117, 104, 0.16), transparent 70%)'
        : 'radial-gradient(420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(101, 117, 104, 0.11), transparent 70%)';

    const revealState = isVisible
        ? 'opacity-100 translate-y-0'
        : 'opacity-0 translate-y-7';

    const transitionTiming = hasEntered
        ? 'transition-all duration-300 ease-out'
        : 'transition-all duration-700 ease-out';

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onClick={onClick}
            style={{
                transitionDelay: !hasEntered && isVisible ? `${staggerDelay}ms` : '0ms',
            }}
            className={`group relative overflow-hidden border ${transitionTiming} ${revealState} hover:-translate-y-1 hover:shadow-[0_12px_30px_-15px_rgba(23,25,28,0.22)] active:scale-[0.99] ${baseSurface} ${className}`}
        >
            {/* Cursor Telemetry Spotlight */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background: spotlightGradient }}
            />

            {/* Corner Crosshair Brackets (┌ ┐ └ ┘) */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#657568] opacity-0 -translate-x-1 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-[#657568] opacity-0 translate-x-1 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-[#657568] opacity-0 -translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-[#657568] opacity-0 translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
            />

            {/* Card Content */}
            <div className="relative z-10 h-full">{children}</div>
        </div>
    );
}