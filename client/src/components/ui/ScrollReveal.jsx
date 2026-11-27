import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({
    children,
    delay = 0,
    className = '',
    yOffset = 20,
}) {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(el);
                }
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -30px 0px',
            }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                transitionDelay: isVisible ? `${delay}ms` : '0ms',
                transform: isVisible ? 'translateY(0px)' : `translateY(${yOffset}px)`,
            }}
            className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isVisible ? 'opacity-100' : 'opacity-0'
                } ${className}`}
        >
            {children}
        </div>
    );
}