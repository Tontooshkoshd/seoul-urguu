import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/** value(0..1) -> y px offset */
function useParallax(value, distance) {
    return useTransform(value, [0, 1], [-distance, distance]);
}

function ImageItem({ id, imageSrc }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref });
    const y = useParallax(scrollYProgress, 300);

    return (
        <section className="mp-img-container">
            <div ref={ref}>
                <img src={imageSrc} alt={`Render #0${id}`} loading="lazy" decoding="async" />
            </div>
            <motion.h2
                initial={{ visibility: "hidden" }}
                animate={{ visibility: "visible" }}
                style={{ y }}
            >
                {`#00${id}`}
            </motion.h2>
        </section>
    );
}

export default function MotionParallax() {
    const images = ["/render-6.webp", "/render-7.webp", "/render-8.webp", "/render-9.webp", "/render-10.webp"];
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001,
    });

    return (
        <div id="motion-parallax-example">
            {images.map((src, idx) => (
                <ImageItem key={idx + 1} id={idx + 1} imageSrc={src} />
            ))}
            <motion.div className="mp-progress" style={{ scaleX }} />
            <ParallaxStyles />
        </div>
    );
}

/** Local styles */
function ParallaxStyles() {
    return (
        <style>{`
      .mp-img-container {
        height: 100vh;
        scroll-snap-align: start;
        display: flex; justify-content: center; align-items: center;
        position: relative;
      }
      .mp-img-container > div {
        width: 300px; height: 400px; margin: 20px;
        background: #f5f5f5; overflow: hidden;
      }
      .mp-img-container img { width: 300px; height: 400px; object-fit: cover; }
      @media (max-width: 500px) {
        .mp-img-container > div { width: 150px; height: 200px; }
        .mp-img-container img { width: 150px; height: 200px; }
      }
      .mp-img-container h2 {
        color: #8df0cc; margin: 0;
        font-family: "Azeret Mono", monospace;
        font-size: 50px; font-weight: 700; letter-spacing: -3px; line-height: 1.2;
        position: absolute; display: inline-block;
        top: calc(50% - 25px); left: calc(50% + 120px);
      }
      .mp-progress {
        position: fixed; left: 0; right: 0; height: 5px;
        background: #8df0cc; bottom: 50px; transform: scaleX(0); transform-origin: left;
      }
    `}</style>
    );
}
