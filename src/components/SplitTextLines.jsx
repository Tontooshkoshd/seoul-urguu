// src/components/SplitTextLines.jsx
import React, {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { motion } from "framer-motion";

export default function SplitTextLines({
    text = "",
    className = "",
    lineClassName = "",
    revealY = 28,
    delayChildren = 0.1,
    lineStagger = 0.12,
    noWrap = false,
    staggerLines = false,
}) {
    const containerRef = useRef(null);
    const [lines, setLines] = useState([]); // ["Сөүл өргөө — ...", "..."]

    // words массивыг аюулгүй үүсгэнэ
    const words = useMemo(() => {
        const t = typeof text === "string" ? text : String(text ?? "");
        return t.trim().length ? t.trim().split(/\s+/) : [];
    }, [text]);

    if (!staggerLines) {
        return (
            <motion.span
                className={className}
                initial={{ opacity: 0, y: revealY }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: delayChildren }}
                style={{
                    display: "inline-block",
                    whiteSpace: noWrap ? "nowrap" : "normal",
                    width: noWrap ? "auto" : "100%",
                }}
            >
                {text}
            </motion.span>
        );
    }
    useLayoutEffect(() => {
        if (typeof document === "undefined") return;

        const el = containerRef.current;
        if (!el) return;

        const wordSpans = Array.from(el.querySelectorAll("[data-word-idx]"));
        if (!wordSpans.length) {
            setLines([]); // хэмжилт хийж чадаагүй бол хоослоод буцаана
            return;
        }

        const grouped = [];
        let currentLine = "";
        let lastTop = null;

        for (let i = 0; i < wordSpans.length; i++) {
            const span = wordSpans[i];
            const top = span?.offsetTop ?? 0;
            const word = span?.textContent ?? "";

            if (lastTop === null) lastTop = top;

            // top өөрчлөгдвөл шинэ мөр
            if (Math.abs(top - lastTop) > 1) {
                grouped.push(currentLine.trimEnd());
                currentLine = "";
                lastTop = top;
            }
            currentLine += word;
            if (i < wordSpans.length - 1) currentLine += " ";
        }

        if (currentLine.trim().length) grouped.push(currentLine.trimEnd());
        setLines(grouped);
    }, [words]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const r = () => setLines([]); // эхлээд хоослоод (дараагийн paint дээр useLayoutEffect дахин тооцоолно)
        window.addEventListener("resize", r);
        return () => window.removeEventListener("resize", r);
    }, []);

    // Container (stagger for lines)
    const container = {
        hidden: { opacity: 1 },
        show: {
            opacity: 1,
            transition: {
                delayChildren,
                staggerChildren: staggerLines ? lineStagger : 0,
            },
        },
    };
    // Line tween
    const lineVar = {
        hidden: { y: revealY, opacity: 0 },
        show: {
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 260, damping: 24 },
        },
    };
    return (
        <span style={{ position: "relative", display: "inline-block", width: "100%" }}>
            {/* 1) Хэмжилтийн үеийн түр render (үл харагдах) */}
            <div
                ref={containerRef}
                aria-hidden
                style={{
                    position: "absolute",
                    visibility: "hidden",
                    pointerEvents: "none",
                    whiteSpace: noWrap ? "nowrap" : "normal",   // ← өөрчилөв
                    width: noWrap ? "auto" : "100%",            // ← өөрчилөв
                    top: 0,
                    left: 0,
                    zIndex: -1,
                }}
                className={className}
            >
                {words.map((w, i) => (
                    <span key={i} data-word-idx={i} style={{ display: "inline" }}>
                        {w}
                        {i < words.length - 1 ? " " : ""}
                    </span>
                ))}
            </div>
                        <motion.span
                className={className}
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.6 }}
                style={{
                    display: "inline-block",
                    whiteSpace: noWrap ? "nowrap" : "normal",   // ← өөрчилөв
                    width: noWrap ? "auto" : "100%",            // ← өөрчилөв
                }}
            >
                {lines.map((ln, i) => (
                    <motion.span
                        key={i}
                        variants={lineVar}
                        className={lineClassName}
                        style={{ display: "block", willChange: "transform,opacity" }}
                    >
                        {ln}
                    </motion.span>
                ))}
            </motion.span>
        </span>
    );
}
