// src/components/Hero.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import { MotionConfig, motion, AnimatePresence } from "framer-motion";
import HeroModel from "./HeroModel";

const WHEEL_COOLDOWN = 620;
const LOCK_BREAKPOINT = 1280;
const HERO_STEPS = [
    {
        id: "intro",
        title: "Сөүл өргөө — Орчин үеийн ухаалаг орон сууц",
        description: "Металл фасад • Удаан эдэлгээ • Дулаан алдагдал багатай хийц"
    },
    {
        id: "comfort",
        title: "Ухаалаг шийдлээр цогцлоосон тав тух",
        description: "Дотор засал, инженерийн шийдэл, аюулгүй байдлын системийг нэг дор ухаалгаар удирдаарай."
    },
    {
        id: "quality",
        title: "Солонгос стандартын чанар ба найдвартай байдал",
        description: "Эрчим хүчний хэмнэлттэй дулаалгын систем, бат бөх хийцийн нэгдэл."
    },
    {
        id: "cta",
        title: "Төслийн дэлгэрэнгүйтэй танилцахад бэлэн үү?",
        description: "Дараагийн хэсэгт \"Төслийн тухай\" мэдээллийг бэлтгэлээ."
    }
];

export default function Hero() {
    const heroRef = useRef(null);
    const scrollBlockRef = useRef(false);
    const stepRef = useRef(0);
    const [step, setStep] = useState(0);
    const [isLocked, setIsLocked] = useState(true);
    const [allowWheelLock, setAllowWheelLock] = useState(() => {
        if (typeof window === "undefined") return true;
        return window.innerWidth >= LOCK_BREAKPOINT;
    });

    const updateStep = useCallback((nextStep) => {
        stepRef.current = nextStep;
        setStep(nextStep);
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const updateAllowLock = () => {
            const shouldLock = window.innerWidth >= LOCK_BREAKPOINT;
            setAllowWheelLock(shouldLock);
            if (!shouldLock) {
                stepRef.current = 0;
                setStep(0);
                setIsLocked(false);
            }
        };

        updateAllowLock();
        window.addEventListener("resize", updateAllowLock);
        return () => window.removeEventListener("resize", updateAllowLock);
    }, []);

    useEffect(() => {
        const node = heroRef.current;
        if (!node || !allowWheelLock) return;

        const handleWheel = (event) => {
            if (!isLocked) return;
            const delta = event.deltaY;
            if (!delta) return;
            const goingDown = delta > 0;
            const atLastStep = stepRef.current >= HERO_STEPS.length - 1;
            const atFirstStep = stepRef.current <= 0;

            if (scrollBlockRef.current) {
                event.preventDefault();
                return;
            }

            if (goingDown && !atLastStep) {
                event.preventDefault();
                scrollBlockRef.current = true;
                updateStep(stepRef.current + 1);
                window.setTimeout(() => {
                    scrollBlockRef.current = false;
                }, WHEEL_COOLDOWN);
                return;
            }

            if (!goingDown && !atFirstStep) {
                event.preventDefault();
                scrollBlockRef.current = true;
                updateStep(stepRef.current - 1);
                window.setTimeout(() => {
                    scrollBlockRef.current = false;
                }, WHEEL_COOLDOWN);
                return;
            }

            if (goingDown && atLastStep) {
                setIsLocked(false);
                requestAnimationFrame(() => {
                    const about = document.querySelector("#about");
                    if (about) {
                        about.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                });
            }
        };

        node.addEventListener("wheel", handleWheel, { passive: false });
        return () => {
            node.removeEventListener("wheel", handleWheel);
        };
    }, [allowWheelLock, isLocked, updateStep]);

    useEffect(() => {
        const node = heroRef.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting && allowWheelLock) {
                    setIsLocked(true);
                }
            },
            { threshold: 0.65 }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [allowWheelLock]);

    const maxStepIndex = HERO_STEPS.length - 1;
    const clampedStep = Math.min(step, maxStepIndex);
    const heroProgress = maxStepIndex > 0 ? clampedStep / maxStepIndex : 0;
    const activeSlide = HERO_STEPS[clampedStep];

    return (
        <MotionConfig reducedMotion="user">
            <section
                id="home"
                className="hero relative flex items-center justify-center min-h-[100vh] w-full overflow-hidden pt-[1px]"
                aria-labelledby="hero-title"
                ref={heroRef}
            >
                {/* Hero 3D model background */}
                <div className="absolute inset-0 z-0">
                    <HeroModel progress={heroProgress} />
                </div>
                
                {/* Overlay gradient */}
                <motion.div
                    className="absolute inset-0 bg-gradient-to-b from-[#080f1e]/60 via-transparent to-[#101a2c]/25 z-[1]"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                />

                {/* CONTENT */}
                <div className="relative z-10 flex flex-col items-center justify-center text-center px-6">
                    <h1 id="hero-title" className="golden-title sr-only">
                        {activeSlide.title}
                    </h1>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeSlide.id}
                            initial={{ opacity: 0, y: 52 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -48 }}
                            transition={{ duration: 0.85, ease: "easeOut" }}
                            className="flex flex-col items-center text-center gap-4"
                        >
                            <motion.span
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
                                className="text-xs uppercase tracking-[0.48em] text-white/70"
                                aria-hidden="true"
                            >
                               
                            </motion.span>
                            <motion.h2
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.75, ease: "easeOut", delay: 0.1 }}
                                className="text-3xl md:text-6xl font-semibold leading-tight text-white tracking-tight max-w-[22ch]"
                                aria-live="polite"
                            >
                                {activeSlide.title}
                            </motion.h2>
                            {activeSlide.description && (
                                <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.18 }}
                                    className="text-base md:text-lg text-white/90 max-w-[48ch]"
                                >
                                    {activeSlide.description}
                                </motion.p>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: isLocked ? 1 : 0, y: isLocked ? 0 : 24 }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                        className="mt-12 flex flex-col items-center gap-2 text-white/70 text-xs uppercase tracking-[0.48em]"
                    >
                        <span className="text-white/50">Доош гүйлгэж үргэлжлүүл</span>
                    </motion.div>
                </div>
            </section>
        </MotionConfig>
    );
}
