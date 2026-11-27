import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Trophy, ArrowUp, ArrowDown } from 'lucide-react';

const STORAGE_KEY = 'joseph_dev_rover_highscore';

export default function PacketRunnerGame() {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('IDLE');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? parseInt(saved, 10) : 0;
    });

    const engineRef = useRef({
        status: 'IDLE',
        speed: 360,
        score: 0,
        distance: 0,
        lastTime: 0,
        spawnTimer: 1.2,
        groundOffset: 0,
        rover: {
            x: 64,
            y: 0,
            vy: 0,
            width: 44,
            height: 26,
            isGrounded: true,
            isDucking: false,
            wheelAngle: 0,
        },
        obstacles: [],
        particles: [],
    });

    const resetAndStart = useCallback(() => {
        const engine = engineRef.current;
        engine.status = 'PLAYING';
        engine.speed = 360;
        engine.score = 0;
        engine.distance = 0;
        engine.lastTime = performance.now();
        engine.spawnTimer = 1.0;
        engine.obstacles = [];
        engine.particles = [];
        engine.rover = {
            x: 64,
            y: 0,
            vy: 0,
            width: 44,
            height: 26,
            isGrounded: true,
            isDucking: false,
            wheelAngle: 0,
        };
        setScore(0);
        setGameState('PLAYING');
    }, []);

    const triggerJump = useCallback(() => {
        const engine = engineRef.current;
        if (engine.status === 'IDLE' || engine.status === 'GAME_OVER') {
            resetAndStart();
            return;
        }
        if (engine.status === 'PLAYING' && engine.rover.isGrounded) {
            engine.rover.vy = -560;
            engine.rover.isGrounded = false;
            engine.rover.isDucking = false;

            for (let i = 0; i < 6; i++) {
                engine.particles.push({
                    x: engine.rover.x + 10,
                    y: 0,
                    vx: -80 - Math.random() * 120,
                    vy: -40 - Math.random() * 90,
                    life: 0.35,
                });
            }
        }
    }, [resetAndStart]);

    const setDuck = useCallback((active) => {
        const engine = engineRef.current;
        if (engine.status !== 'PLAYING') return;
        engine.rover.isDucking = active;
        if (active && !engine.rover.isGrounded) {
            engine.rover.vy = Math.max(engine.rover.vy, 520);
        }
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
                e.preventDefault();
                triggerJump();
            } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
                e.preventDefault();
                setDuck(true);
            }
        };

        const handleKeyUp = (e) => {
            if (['ArrowDown', 'KeyS'].includes(e.code)) {
                setDuck(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [triggerJump, setDuck]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const resizeCanvas = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            const dpr = window.devicePixelRatio || 1;
            const rect = parent.getBoundingClientRect();
            const height = 270;
            canvas.width = rect.width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${rect.width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const drawRover = (ctx, rover, groundY, time) => {
            const h = rover.isDucking ? 17 : rover.height;
            const w = rover.isDucking ? 50 : rover.width;
            const topY = groundY - h + rover.y;

            ctx.save();
            ctx.strokeStyle = '#17191C';
            ctx.fillStyle = '#F2F0EA';
            ctx.lineWidth = 1.75;

            ctx.beginPath();
            ctx.rect(rover.x, topY, w, h - 7);
            ctx.fill();
            ctx.stroke();

            if (!rover.isDucking) {
                ctx.beginPath();
                ctx.rect(rover.x + 8, topY - 6, 20, 6);
                ctx.fill();
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(rover.x + 12, topY - 6);
                ctx.lineTo(rover.x + 12, topY - 15);
                ctx.stroke();

                const blink = Math.sin(time * 0.01) > -0.3;
                ctx.fillStyle = blink ? '#657568' : '#17191C';
                ctx.beginPath();
                ctx.arc(rover.x + 12, topY - 16, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = '#657568';
            ctx.fillRect(rover.x + w - 5, topY + 4, 3, 5);

            const wheelPositions = [rover.x + 10, rover.x + w - 10];
            const wheelY = groundY - 6 + rover.y;
            wheelPositions.forEach((wx) => {
                ctx.fillStyle = '#F2F0EA';
                ctx.beginPath();
                ctx.arc(wx, wheelY, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(
                    wx + Math.cos(rover.wheelAngle) * 4,
                    wheelY + Math.sin(rover.wheelAngle) * 4
                );
                ctx.lineTo(
                    wx - Math.cos(rover.wheelAngle) * 4,
                    wheelY - Math.sin(rover.wheelAngle) * 4
                );
                ctx.stroke();
            });

            ctx.restore();
        };

        const drawObstacle = (ctx, obs, groundY) => {
            ctx.save();
            ctx.strokeStyle = '#17191C';
            ctx.lineWidth = 1.75;

            if (obs.type === 'FIREWALL') {
                const topY = groundY - obs.height;
                ctx.fillStyle = '#17191C';
                ctx.fillRect(obs.x, topY, obs.width, obs.height);

                ctx.strokeStyle = '#F2F0EA';
                ctx.lineWidth = 1.2;
                for (let y = topY + 6; y < groundY - 4; y += 8) {
                    ctx.beginPath();
                    ctx.moveTo(obs.x + 3, y);
                    ctx.lineTo(obs.x + obs.width - 3, y + 4);
                    ctx.stroke();
                }
            } else if (obs.type === 'BUG_BLOCK') {
                const topY = groundY - obs.height;
                ctx.fillStyle = '#E6E3DA';
                ctx.fillRect(obs.x, topY, obs.width, obs.height);
                ctx.strokeRect(obs.x, topY, obs.width, obs.height);

                ctx.beginPath();
                ctx.moveTo(obs.x + 5, topY + 5);
                ctx.lineTo(obs.x + obs.width - 5, groundY - 5);
                ctx.moveTo(obs.x + obs.width - 5, topY + 5);
                ctx.lineTo(obs.x + 5, groundY - 5);
                ctx.stroke();
            } else if (obs.type === 'DRONE') {
                const topY = groundY - obs.yOffset - obs.height;
                ctx.fillStyle = '#F2F0EA';
                ctx.fillRect(obs.x, topY, obs.width, obs.height);
                ctx.strokeRect(obs.x, topY, obs.width, obs.height);

                ctx.beginPath();
                ctx.moveTo(obs.x - 4, topY - 4);
                ctx.lineTo(obs.x + obs.width + 4, topY - 4);
                ctx.stroke();

                ctx.fillStyle = '#657568';
                ctx.fillRect(obs.x + 4, topY + 4, 6, 4);
            }

            ctx.restore();
        };

        const loop = (now) => {
            const engine = engineRef.current;
            const dt = Math.min((now - (engine.lastTime || now)) / 1000, 0.05);
            engine.lastTime = now;

            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            const groundY = height - 42;

            ctx.fillStyle = '#F2F0EA';
            ctx.fillRect(0, 0, width, height);

            ctx.strokeStyle = 'rgba(36, 38, 41, 0.05)';
            ctx.lineWidth = 1;
            const gridSize = 36;
            const gridShift = engine.groundOffset % gridSize;
            for (let x = -gridShift; x < width; x += gridSize) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, groundY);
                ctx.stroke();
            }

            if (engine.status === 'PLAYING') {
                engine.speed = Math.min(760, engine.speed + dt * 11);
                engine.distance += engine.speed * dt;
                engine.groundOffset += engine.speed * dt;

                const currentScore = Math.floor(engine.distance / 28);
                if (currentScore !== engine.score) {
                    engine.score = currentScore;
                    setScore(currentScore);
                }

                const rover = engine.rover;
                rover.wheelAngle += (engine.speed * dt) / 6;
                if (!rover.isGrounded) {
                    rover.vy += 1520 * dt;
                    rover.y += rover.vy * dt;
                    if (rover.y >= 0) {
                        rover.y = 0;
                        rover.vy = 0;
                        rover.isGrounded = true;
                    }
                }

                engine.spawnTimer -= dt;
                if (engine.spawnTimer <= 0) {
                    const roll = Math.random();
                    if (engine.score > 140 && roll > 0.72) {
                        engine.obstacles.push({
                            type: 'DRONE',
                            x: width + 20,
                            width: 34,
                            height: 14,
                            yOffset: 24,
                        });
                    } else if (roll > 0.45) {
                        engine.obstacles.push({
                            type: 'FIREWALL',
                            x: width + 20,
                            width: 22,
                            height: 36 + Math.floor(Math.random() * 14),
                        });
                    } else {
                        engine.obstacles.push({
                            type: 'BUG_BLOCK',
                            x: width + 20,
                            width: 38,
                            height: 24,
                        });
                    }

                    const minGap = Math.max(0.68, 1.35 - engine.speed / 950);
                    engine.spawnTimer = minGap + Math.random() * 0.55;
                }

                const rHeight = rover.isDucking ? 17 : rover.height;
                const rWidth = rover.isDucking ? 50 : rover.width;
                const rBox = {
                    left: rover.x + 5,
                    right: rover.x + rWidth - 5,
                    top: groundY - rHeight + rover.y + 4,
                    bottom: groundY + rover.y - 2,
                };

                for (let i = engine.obstacles.length - 1; i >= 0; i--) {
                    const obs = engine.obstacles[i];
                    obs.x -= engine.speed * dt;

                    const obsTop =
                        obs.type === 'DRONE'
                            ? groundY - obs.yOffset - obs.height
                            : groundY - obs.height;
                    const obsBottom =
                        obs.type === 'DRONE' ? groundY - obs.yOffset : groundY;

                    const oBox = {
                        left: obs.x + 3,
                        right: obs.x + obs.width - 3,
                        top: obsTop + 2,
                        bottom: obsBottom - 2,
                    };

                    const hit =
                        rBox.right > oBox.left &&
                        rBox.left < oBox.right &&
                        rBox.bottom > oBox.top &&
                        rBox.top < oBox.bottom;

                    if (hit) {
                        engine.status = 'GAME_OVER';
                        setGameState('GAME_OVER');
                        setHighScore((prev) => {
                            const nextBest = Math.max(prev, engine.score);
                            localStorage.setItem(STORAGE_KEY, String(nextBest));
                            return nextBest;
                        });
                        break;
                    }

                    if (obs.x + obs.width < -30) {
                        engine.obstacles.splice(i, 1);
                    }
                }
            }

            for (let i = engine.particles.length - 1; i >= 0; i--) {
                const p = engine.particles[i];
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.life -= dt;
                if (p.life <= 0) {
                    engine.particles.splice(i, 1);
                    continue;
                }
                ctx.fillStyle = '#657568';
                ctx.fillRect(p.x, groundY + p.y - 4, 3, 3);
            }

            ctx.strokeStyle = '#17191C';
            ctx.lineWidth = 1.75;
            ctx.beginPath();
            ctx.moveTo(0, groundY);
            ctx.lineTo(width, groundY);
            ctx.stroke();

            const tickStep = 48;
            const tickShift = engine.groundOffset % tickStep;
            ctx.lineWidth = 1;
            for (let x = -tickShift; x < width; x += tickStep) {
                ctx.beginPath();
                ctx.moveTo(x, groundY);
                ctx.lineTo(x - 6, groundY + 7);
                ctx.stroke();
            }

            engine.obstacles.forEach((obs) => drawObstacle(ctx, obs, groundY));
            drawRover(ctx, engine.rover, groundY, now);

            animationFrameId = requestAnimationFrame(loop);
        };

        animationFrameId = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, []);

    return (
        <div className="border border-[#242629]/25 bg-[#F2F0EA] select-none">
            <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-[#242629]/15 bg-white/40 font-mono text-xs">
                <div className="flex items-center gap-2.5">
                    <span
                        className={`w-2 h-2 rounded-full ${gameState === 'PLAYING'
                            ? 'bg-[#657568] animate-pulse'
                            : gameState === 'GAME_OVER'
                                ? 'bg-red-700'
                                : 'bg-[#242629]/40'
                            }`}
                    />
                    <span className="uppercase tracking-widest text-[#242629]/80">
                        {gameState === 'PLAYING'
                            ? 'TELEMETRY: ONLINE'
                            : gameState === 'GAME_OVER'
                                ? 'SIGNAL: INTERRUPTED'
                                : 'UNIT: ROVER-01 READY'}
                    </span>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1.5 text-[#242629]/70">
                        <Trophy className="w-3.5 h-3.5 text-[#657568]" />
                        <span>HI: {String(highScore).padStart(5, '0')}</span>
                    </div>
                    <div className="font-bold text-[#17191C]">
                        DIST: {String(score).padStart(5, '0')}m
                    </div>
                </div>
            </div>

            <div
                onPointerDown={triggerJump}
                className="relative w-full overflow-hidden cursor-pointer touch-none"
            >
                <canvas ref={canvasRef} className="block w-full" />

                {gameState === 'IDLE' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F2F0EA]/75 backdrop-blur-[1px] p-4 text-center">
                        <p className="font-mono text-xs uppercase tracking-widest text-[#657568] mb-2">
                            Autonomous Obstacle Avoidance
                        </p>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                resetAndStart();
                            }}
                            className="inline-flex items-center gap-2.5 bg-[#17191C] text-[#F2F0EA] px-6 py-3 text-xs font-mono uppercase tracking-widest hover:bg-[#657568] transition-colors"
                        >
                            <Play className="w-3.5 h-3.5" />
                            <span>Deploy Rover</span>
                        </button>
                        <p className="mt-3 font-mono text-[11px] text-[#242629]/65">
                            Press SPACE / UP or Tap screen to jump
                        </p>
                    </div>
                )}

                {gameState === 'GAME_OVER' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#17191C]/88 text-[#F2F0EA] p-4 text-center">
                        <span className="font-mono text-xs uppercase tracking-widest text-[#657568] mb-1">
                            Collision Detected
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                            Connection Lost at {score}m
                        </h3>
                        <p className="font-mono text-xs text-[#F2F0EA]/70 mt-1 mb-5">
                            Best Distance: {highScore}m
                        </p>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                resetAndStart();
                            }}
                            className="inline-flex items-center gap-2 bg-[#F2F0EA] text-[#17191C] px-6 py-2.5 text-xs font-mono uppercase tracking-widest hover:bg-[#657568] hover:text-[#F2F0EA] transition-colors"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reboot System</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-[#242629]/15 bg-white/30 font-mono text-[11px] text-[#242629]/70">
                <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 border border-[#242629]/25 bg-[#F2F0EA]">
                            SPACE
                        </kbd>
                        <span>/</span>
                        <ArrowUp className="w-3 h-3" />
                        <span>Jump</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <ArrowDown className="w-3 h-3" />
                        <span>Low Profile / Fast Drop</span>
                    </span>
                </div>
                <span className="hidden sm:inline">Touch / Click Supported</span>
            </div>
        </div>
    );
}