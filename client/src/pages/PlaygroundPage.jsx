import { Link } from 'react-router-dom';
import { ArrowLeft, Cpu } from 'lucide-react';
import PacketRunnerGame from '../components/game/PacketRunnerGame';
import { usePageMeta } from '../hooks/usePageMeta';

export default function PlaygroundPage() {
    usePageMeta({
        title: 'Interactive Lab',
        description: 'Minimalist browser-based rover simulation and interactive sandbox.',
    });

    return (
        <section className="editorial-container py-12 sm:py-20">
            <div className="mb-8">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#242629]/70 hover:text-[#657568] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                </Link>
            </div>

            <header className="border-b border-[#242629]/15 pb-8 mb-10">
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#657568] mb-3">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Interactive Sandbox / 01</span>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                    Rover Telemetry Runner
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#242629]/80 max-w-2xl leading-relaxed">
                    A lightweight 2D canvas simulation built with frame-rate independent physics.
                    Navigate past firewall blocks, bug clusters, and latency drones.
                </p>
            </header>

            <PacketRunnerGame />
        </section>
    );
}