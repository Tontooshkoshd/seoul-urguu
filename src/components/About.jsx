import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import Apartments from "./Apartments";
import { Building, Landmark, Hospital, Baby, School, Hotel, ShoppingBag } from "lucide-react";
import SplitTextLines from "./SplitTextLines.jsx";

function LazyBg({ src, className, style }) {
    const ref = useRef(null);
    const inView = useInView(ref, { amount: 0.25, once: true });
    const [bg, setBg] = useState(null);

    useEffect(() => {
        if (inView && !bg) setBg(src);
    }, [inView, bg, src]);

    return (
        <div
            ref={ref}
            className={className}
            style={{ ...style, ...(bg ? { backgroundImage: `url('${bg}')` } : {}) }}
        />
    );
}

const ease = [0.22, 1, 0.36, 1];

const fadeUp = (y = 40, duration = 1) => ({
    hidden: { y, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { duration, ease }
    }
});

const fadeImage = {
    hidden: { y: 16, opacity: 0, scale: 0.97 },
    visible: {
        y: 0,
        opacity: 1,
        scale: 1,
        transition: { duration: 1.1, ease }
    }
};

const stagger = (staggerChildren = 0.12, delayChildren = 0) => ({
    hidden: {},
    visible: {
        transition: { staggerChildren, delayChildren }
    }
});

function About() {
    const aboutRef = useRef(null);

    // Preload all img src within the section so images appear instantly when scrolled into view
    useEffect(() => {
        if (typeof window === "undefined" || !aboutRef.current) return;

        const preloadTargets = Array.from(aboutRef.current.querySelectorAll("img")).reduce(
            (acc, img) => {
                const src = img.getAttribute("src");
                if (src) acc.add(src);
                return acc;
            },
            new Set()
        );

        if (!preloadTargets.size) return;

        const preloadedImages = [];
        const startPreload = () => {
            preloadTargets.forEach((src) => {
                const image = new Image();
                image.decoding = "async";
                image.loading = "eager";
                image.src = src;
                preloadedImages.push(image);
            });
        };

        let idleHandle;
        if (typeof window.requestIdleCallback === "function") {
            idleHandle = window.requestIdleCallback(startPreload, { timeout: 1500 });
        } else {
            idleHandle = window.setTimeout(startPreload, 300);
        }

        return () => {
            if (typeof window.cancelIdleCallback === "function" && idleHandle) {
                window.cancelIdleCallback(idleHandle);
            } else if (idleHandle) {
                window.clearTimeout(idleHandle);
            }
            preloadedImages.length = 0;
        };
    }, []);

    return (
        <section id="about" ref={aboutRef} className="bg-white to text-[#0C6B73]">
            {/* --- 1 --- */}
            <section id="about-1" className="about-section">
            <motion.div
                        className=" "
                        variants={stagger(0.12, 0)}
                    >
                        <motion.h2
                            className="text-4xl md:text-5xl font-bold mb-6 leading-tight blue-title"
                            variants={fadeUp(28, 1)}
                        >
                            <SplitTextLines
                                text="Төслийн тухай"
                                className=""
                                revealY={28}
                                delayChildren={0.1}
                                lineStagger={0.12}
                            />
                        </motion.h2>

                        <motion.p
                            className="aboutco-text opacity-90 leading-relaxed aboutco-text-color"
                            variants={fadeUp(28, 1)}
                        >
                            <SplitTextLines
                                text="Эйч Өү Ар И Эн Си ХХК-ийн хэрэгжүүлж буй Сөүл Өргөө хотхон төсөл нь Бүгд Найрамдах Солонгос Улсын чанарын шаардлагад нийцсэн барилгын материал ашиглан, олон улсын стандартад бүрэн нийцсэн, хүний амьдрах орчны хэрэгцээг бүхэлд нь хангасан орон сууцны цогцолбор юм."
                                className=""
                                revealY={28}
                                delayChildren={0.2}
                                lineStagger={0.08}
                            />
                        </motion.p>
                    </motion.div>

                <motion.div
                    className="about-image card-split__img card-split__frame"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                >
                    <motion.img
                        variants={fadeImage}
                        src="/f1.webp "
                        alt="Төслийн тухай"
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                    />
                </motion.div>
            </section>

            {/* --- 2 --- */}
            <section id="about-2" className="about-section about-alt">
                <motion.div
                    className="about-image"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                >
                    <motion.img
                        variants={fadeImage}
                        src="/f4.webp"
                        alt="Төслийн дэлгэрэнгүй"
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                    />
                </motion.div>

                <motion.div
                    className="about-text"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                >
                        <motion.h2
                            className="text-4xl md:text-5xl font-bold mb-6 golden-title"
                            variants={fadeUp(30, 1)}
                        >
                            <SplitTextLines
                                text="Төслийн дэлгэрэнгүй"
                                className=""
                                revealY={28}
                                delayChildren={0.1}
                                lineStagger={0.12}
                                noWrap={true}           // ← нэг мөрт барина
                            />
                        </motion.h2>
                    <motion.p
                        className="text-lg opacity-90 aboutco-text"
                        variants={fadeUp(24, 1)}
                    >
                        <SplitTextLines
                            text={`“Сөүл Өргөө хотхон” нь Баянзүрх дүүргийн 13 дугаар хороо, БЗД-ийн цагдаагийн хэлтсийн урд байрлах дахин төлөвлөлтийн “Ё” хэсэгчилсэн талбайн хүрээнд хэрэгжиж буй томоохон бүтээн байгуулалтын төсөл бөгөөд сургууль, цэцэрлэг, худалдаа үйлчилгээний төв, спорт цогцолбор, ногоон байгууламж, гадна авто зогсоол болон бусад дэд бүтцийн цогц шийдлүүдийг багтаасан, амьдрах, ажиллах, амрах орчныг нэг дор төвлөрүүлсэн хотхоны шинэ загвар бий болгож байна.`}
                            revealY={28}
                            delayChildren={0.2}
                            lineStagger={0.08}
                        />
                    </motion.p>
                </motion.div>
            </section>

            {/* --- 3 --- */}
            <section id="about-1" className="about-section">
                <motion.div
                    className="about-text"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    variants={stagger(0.08, 0)}
                >
                    <motion.h2
                        className=" text-4xl md:text-5xl font-bold mb-6 leading-tight blue-title"
                        variants={fadeUp(28, 1)}
                    >
                        <SplitTextLines
                            text="1-р ээлжид"
                            revealY={28}
                            delayChildren={0.12}
                            lineStagger={0.08}
                            noWrap
                        />
                    </motion.h2>
                    <motion.ul
                        className="list-disc pl-6 space-y-3 text-lg opacity-90 leading-relaxed aboutco-text-color"
                        variants={stagger(0.06, 0.05)}
                    >
                        {[
                            "15 давхар, 4 блок бүхий 448 айлын орон сууц",
                            "40 ширхэг агуулах",
                            "98 автомашины дулаан зогсоол",
                            "5 давхар, 1 блок нэгдсэн үйлчилгээний төв"
                        ].map((t) => (
                            <motion.li key={t} variants={fadeUp(16, 0.8)}>
                                <SplitTextLines
                                    text={t}
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                />
                            </motion.li>
                        ))}
                    </motion.ul>
                </motion.div>

                <motion.div
                    className="about-image"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                >
                    <motion.img
                        variants={fadeImage}
                        src="/f3.webp"
                        alt="Ээлж 1"
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                    />
                </motion.div>
            </section>

            {/* --- 5 (KEEP) --- */}
            <section id="about-5" className="relative min-h-[100vh] flex items-center justify-center overflow-hidden text-white" style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}>
                <LazyBg
                    src="/f5.webp"
                    className="absolute inset-0 bg-cover bg-center about5-bg"
                    style={{ backgroundColor: "#0C6B73" }}
                />
                <div className="absolute inset-0 bg-black/60" />
                <div className="relative z-10 grid md:grid-cols-2 gap-20 w-full max-w-[90rem] px-2 sm:px-3 lg:px-5 mx-auto items-center">
                    <motion.div
                        className="text-center md:text-left"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.25 }}
                        variants={stagger(0.12, 0)}
                    >
                        <motion.h2
                            className="about4-title about4-shine text-5xl md:text-6xl font-bold mb-6 golden-title "
                            variants={fadeUp(40, 1.2)}
                        >
                            <SplitTextLines
                                text="Байршил ба дэд бүтэц"
                                revealY={32}
                                delayChildren={0.12}
                                lineStagger={0.08}
                                noWrap
                            />
                        </motion.h2>
                        <motion.p
                            className="aboutco-text about-text about4-text text-white/90 md:mx-0"
                            variants={fadeUp(28, 1.1)}
                        >
                            <SplitTextLines
                                text={`“Сөүл Өргөө хотхон” нь Баянзүрх дүүргийн 13-р хороо, Цагдаагийн хэлтсийн урд байрлах “Ё” хэсэгчилсэн дахин төлөвлөлтийн талбайд байрлана. Хотын төвөөс ердөө 4.2 км зайд төрийн болон хувийн үйлчилгээний байгууллагуудын төвлөрсөн бүсэд оршдог.`}
                                revealY={28}
                                delayChildren={0.2}
                                lineStagger={0.08}
                            />
                        </motion.p>
                    </motion.div>

                    <motion.div
                        className="bg-white/10 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-lg mx-auto md:mx-0"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUp(24, 0.9)}
                    >
                        <h3 className="text-2xl font-semibold mb-4 text-[#f8d77d]">
                            <SplitTextLines
                                text="Ойролцоох байгууллагууд"
                                revealY={20}
                                delayChildren={0.08}
                                lineStagger={0.06}
                                noWrap
                            />
                        </h3>
                        <ul className="space-y-2 text-white/90 text-sm">
                            <li className="flex items-center gap-2">
                                <Building className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="Хотын төвөөс – 4.2 км"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <Landmark className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="БЗД-ийн тамгийн газар – 650 м"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <Hospital className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="БЗД-ийн нэгдсэн эмнэлэг – 900 м"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <Hospital className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="Цэргийн госпитал – 950 м"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <Baby className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="“Өргөө” амаржих газар – 450 м"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <School className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="14, 56-р сургууль – 400–500 м"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <Hotel className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="“Сүнжингранд” зочид буудал – 600 м"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                            <li className="flex items-center gap-2">
                                <ShoppingBag className="w-4 h-4 text-[#F8D77D]" />
                                <SplitTextLines
                                    text="“Өгөөмөр”, “Нарантуул” – 900 м–1 км"
                                    revealY={16}
                                    delayChildren={0.08}
                                    lineStagger={0.06}
                                    className="inline-block"
                                />
                            </li>
                        </ul>
                    </motion.div>
                </div>
            </section>

            {/* --- 6 --- */}
            <section id="about-2" className="about-section ">
                <motion.div
                    className="about-text"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    variants={stagger(0.08, 0)}
                >
                    <motion.h2 className="about-heading-gold blue-title" variants={fadeUp(28, 1)}>
                        <SplitTextLines
                            text="Барилгын материал"
                            revealY={28}
                            delayChildren={0.12}
                            lineStagger={0.08}
                            noWrap
                        />
                    </motion.h2>
                    <motion.ul
                        className="list-disc pl-6 space-y-3 text-lg opacity-90 leading-relaxed aboutco-text-color"
                        variants={stagger(0.06, 0.05)}
                    >
                        {[
                            "Төмөр бетон бүрэн цутгамал хийцлэлтэй",
                            "Металл + шилэн фасад",
                            "Дотор заслын материал – БНСУ",
                            "Сантехник, агааржуулалт – ОХУ",
                            "Хяналтын систем – DAHUA"
                        ].map((t) => (
                            <motion.li key={t} variants={fadeUp(16, 0.85)}>
                                <SplitTextLines
                                    text={t}
                                    revealY={16}
                                    delayChildren={0.08}
                            lineStagger={0.06}
                                />
                            </motion.li>
                        ))}
                    </motion.ul>
                </motion.div>

                <motion.div
                    className="about-image"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                >
                    <motion.img
                        variants={fadeImage}
                        src="/f2.webp"
                        alt="Building materials"
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                    />
                </motion.div>
            </section>

            <Apartments/>

            <section id="about-company" className="about-company" style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}>
                <motion.div
                    className="about-text container"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    variants={stagger(0.12, 0)}
                >
                    <motion.h1 className="aboutco-title blue-title" variants={fadeUp(28, 1)}>
                        <SplitTextLines
                            text="Компанийн танилцуулга"
                            revealY={28}
                            delayChildren={0.12}
                            lineStagger={0.08}
                            noWrap
                        />
                    </motion.h1>

                    <motion.p className="aboutco-text aboutco-text-color" variants={fadeUp(24, 1)}>
                        <SplitTextLines
                            text={`“Эйч Өү Ар И Эн Си” ХХК нь 2008 онд байгуулагдсан бөгөөд сүүлийн 10 гаруй жилийн хугацаанд барилга угсралт, барилгын материалын худалдаа, интерьер дизайн, төслийн менежмент зэрэг салбарт тогтвортой, тасралтгүй үйл ажиллагаа явуулж ирсэн туршлагатай байгууллага юм. Компанийн зүгээс Улаанбаатар хотын 4 дүүрэгт нийт 10 гаруй томоохон орон сууц болон үйлчилгээний барилгын төслийг амжилттай хэрэгжүүлсэн бөгөөд зах зээлд итгэл хүлээсэн нэр хүндтэй хамтрагчийн нэгээр тодорсон байна.`}
                            revealY={24}
                            delayChildren={0.2}
                            lineStagger={0.1}
                        />
                    </motion.p>

                    <motion.h3 className="aboutco-subtitle" variants={fadeUp(20, 0.9)}>
                        <SplitTextLines
                            text="Онцлох төслүүд:"
                            revealY={20}
                            delayChildren={0.1}
                            lineStagger={0.07}
                            noWrap
                        />
                    </motion.h3>

                    <div className="project-grid">
                        <motion.div
                            className="project-card"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            variants={fadeUp(24, 0.9)}
                        >
                            <img src="/horenc.webp" alt="HCC Himchan Center" loading="lazy" decoding="async" fetchPriority="low" />
                            <div className="project-body">
                                <h4>
                                    <SplitTextLines
                                        text="HCC Himchan Center"
                                        revealY={18}
                                        delayChildren={0.08}
                                        lineStagger={0.06}
                                        noWrap
                                    />
                                </h4>
                                <p className="aboutco-text-color">
                                    <SplitTextLines
                                        text="Эмнэлэг болон үйлчилгээний зориулалттай барилга"
                                        revealY={16}
                                        delayChildren={0.08}
                                        lineStagger={0.06}
                                    />
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            className="project-card"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            variants={fadeUp(24, 0.9)}
                        >
                            <img src="/tusul1.webp" alt="Хайрхан хотхон" loading="lazy" decoding="async" fetchPriority="low" />
                            <div className="project-body">
                                <h4>
                                    <SplitTextLines
                                        text="Боловсролын төвийн барилга"
                                        revealY={18}
                                        delayChildren={0.08}
                                        lineStagger={0.06}
                                    />
                                </h4>
                                <p className="aboutco-text-color">
                                    <SplitTextLines
                                        text="Монголын аялал жуулчлалын боловсролын төвийн барилга (2022)"
                                        revealY={16}
                                        delayChildren={0.08}
                                        lineStagger={0.06}
                                    />
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            className="project-card"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.3 }}
                            variants={fadeUp(24, 0.9)}
                        >
                            <img src="/tusul2.webp" alt="Хайрхан хотхон" loading="lazy" decoding="async" fetchPriority="low" />
                            <div className="project-body">
                                <h4>
                                    <SplitTextLines
                                        text="Сургалтын төв"
                                        revealY={18}
                                        delayChildren={0.08}
                                        lineStagger={0.06}
                                        noWrap
                                    />
                                </h4>
                                <p className="aboutco-text-color">
                                    <SplitTextLines
                                        text="Монголын Уул уурхайн нөхөн сэргээлтийн менежментийн сургалтын төв барих төсөл (2019)"
                                        revealY={16}
                                        delayChildren={0.08}
                                        lineStagger={0.06}
                                    />
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </section>

            {/* --- 4 (KEEP) --- */}
            <section id="about-4" className="relative min-h-[100vh] flex items-center justify-center overflow-hidden" style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}>
                <LazyBg
                    src="/KakaoTalk_20250515_112418834_02.webp"
                    className="absolute inset-0 bg-cover bg-center about4-bg"
                    style={{ backgroundColor: "#0C6B73" }}
                />
                <div className="absolute inset-0 bg-black/50" />
                <motion.div
                    className="relative z-10 text-center about-text px-6"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    variants={stagger(0.12, 0)}
                >
                    <motion.h2
                        className="golden-title text-5xl md:text-6xl font-bold mb-6"
                        variants={fadeUp(32, 1.1)}
                    >
                        <SplitTextLines
                            text="Сөүл Өргөө - Таны ирээдүйн гэр"
                            revealY={32}
                            delayChildren={0.12}
                            lineStagger={0.08}
                        />
                    </motion.h2>
                    <motion.p
                        className="max-w-3xl mx-auto text-lg md:text-xl opacity-90 about4-text text-amber-50"
                        variants={fadeUp(24, 1.05)}
                    >
                        <SplitTextLines
                            text="Хотын зүрхэнд, орчин үеийн ухаалаг шийдэл, тав тух, аюулгүй байдлыг нэг дор багтаасан таны ирээдүйн орон зай."
                            revealY={24}
                            delayChildren={0.16}
                            lineStagger={0.08}
                        />
                    </motion.p>
                </motion.div>

                <div className="about4-bottombar ">
                    <div className="row">
                        <span className="label">
                            <SplitTextLines
                                text="Борлуулалтын алба:"
                                revealY={20}
                                delayChildren={0.16}
                                lineStagger={0.08}
                            />
                        </span>
                        {["89995264","89995236","89993712","91979698","80332578","99252510"].map(p => (
                            <a key={p} href={`tel:+976${p}`}>{p}</a>
                        ))}
                    </div>
                </div>
            </section>
        </section>
    );
}

export default About
