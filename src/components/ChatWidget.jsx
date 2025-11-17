import {MessageCircle} from "lucide-react";
import {useEffect, useRef, useState} from "react";

const SESSION_KEY = "horenc-chatbot-session";

const FALLBACK_MESSAGES = [
    {
        id: "bot-0",
        author: "bot",
        text: "Сайн байна уу! Танд юугаар туслах вэ?",
        html: null,
        timestamp: Date.now()
    }
];

const QUICK_QUESTIONS = [
    "Үнэ болон төлбөрийн нөхцөл?",
    "Байршил хаана байдаг вэ?",
    "Борлуултын алба",
    "Facebook"
];

const SALES_CONTACTS = [
    "89995264",
    "89995236",
    "89993712",
    "91979698",
    "80332578",
    "99252510"
];

const FACEBOOK_PAGE = "https://www.facebook.com/profile.php?id=61576541055585";

const buildSalesReply = () => {
    const links = SALES_CONTACTS
        .map(
            (phone) =>
                `<a href="tel:${phone}" class="chat-widget__bubble-link" aria-label="Залгах ${phone}">${phone}</a>`
        )
        .join("");

    return `
        <p>Манай борлуулалтын алба дараах дугааруудаар 24/7 таны дуудлагыг авч байна.</p>
        <div class="chat-widget__bubble-links">${links}</div>
    `;
};

const buildFacebookReply = () => `
    <p>Facebook хуудсаар асуултаа үлдээх бол доорх товчийг дарна уу.</p>
    <a href="${FACEBOOK_PAGE}" target="_blank" rel="noreferrer" class="chat-widget__bubble-link chat-widget__bubble-link--primary">
        Facebook дээр нээх
    </a>
`;

const TOPIC_RESPONSES = [
    {
        keywords: ["үнэ", "price", "une"],
        reply: () => ({
            text: "Манай нэгжийн үнэ сонгон авсан талбай болон давхараас шалтгаална. Дэлгэрэнгүй мэдээллийг борлуулалтын баг 7711-0000 дугаарт өгөх болно.",
            html: null
        })
    },
    {
        keywords: ["байршил", "location", "хаана", "bairshil"],
        reply: () => ({
            text: "“Сөүл Өргөө хотхон” нь Баянзүрх дүүргийн 13 дугаар хороо, БЗД-ийн цагдаагийн хэлтсийн урд байрлах дахин төлөвлөлтийн “Ё” хэсэгчилсэн талбайн хүрээнд хэрэгжиж буй томоохон бүтээн байгуулалтын төсөл юм.",
            html: null
        })
    },
    {
        keywords: ["борлуулалтын", "борлуултын", "borluulalt", "borluultiin"],
        reply: () => ({
            text: `Борлуулалтын алба: ${SALES_CONTACTS.join(", ")}`,
            html: buildSalesReply()
        })
    },
    {
        keywords: ["fb", "facebook"],
        reply: () => ({
            text: "Манай Facebook хуудсанд зочлоорой.",
            html: buildFacebookReply()
        })
    }
];

const getStoredMessages = () => {
    if (typeof window === "undefined") return FALLBACK_MESSAGES;
    try {
        const cached = window.localStorage.getItem(SESSION_KEY);
        if (!cached) return FALLBACK_MESSAGES;
        const parsed = JSON.parse(cached);
        return Array.isArray(parsed) && parsed.length ? parsed : FALLBACK_MESSAGES;
    } catch (error) {
        console.warn("Failed to parse chatbot session", error);
        return FALLBACK_MESSAGES;
    }
};

const saveMessages = (messages) => {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(messages));
    } catch (error) {
        console.warn("Failed to persist chatbot session", error);
    }
};

const createBotReply = (text) => {
    const normalized = text.toLowerCase();
    const topic = TOPIC_RESPONSES.find(({keywords}) => keywords.some((keyword) => normalized.includes(keyword)));
    if (topic) {
        const reply = typeof topic.reply === "function" ? topic.reply() : topic.reply;
        return reply;
    }
    return {
        text: "Таны асуултыг тэмдэглэж авлаа. Манай зөвлөх таньтай удахгүй холбогдох болно.",
        html: null
    };
};

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState(() => getStoredMessages());
    const [input, setInput] = useState("");
    const bodyRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        saveMessages(messages);
    }, [messages]);

    useEffect(() => {
        if (!isOpen) return;
        const bodyEl = bodyRef.current;
        if (bodyEl) {
            bodyEl.scrollTop = bodyEl.scrollHeight;
        }
        inputRef.current?.focus();
    }, [isOpen, messages.length]);

    const processMessage = (rawText) => {
        const trimmed = rawText.trim();
        if (!trimmed) return;
        const userMessage = {
            id: `user-${Date.now()}`,
            author: "user",
            text: trimmed,
            html: null,
            timestamp: Date.now()
        };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");

        setTimeout(() => {
            const botReply = createBotReply(trimmed);
            setMessages((prev) => [
                ...prev,
                {
                    id: `bot-${Date.now()}`,
                    author: "bot",
                    text: botReply.text,
                    html: botReply.html ?? null,
                    timestamp: Date.now()
                }
            ]);
        }, 400);
    };

    const handleSend = () => {
        processMessage(input);
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    };

    const handleQuickAsk = (question) => {
        setIsOpen(true);
        processMessage(question);
    };

    const toggleWindow = () => {
        setIsOpen((prev) => !prev);
    };

    return (
        <div className={`chat-widget${isOpen ? " chat-widget--open" : ""}`} aria-live="polite">
            <button
                type="button"
                className="chat-widget__toggle"
                aria-label={isOpen ? "Чатботыг хаах" : "Чатботыг нээх"}
                aria-pressed={isOpen}
                onClick={toggleWindow}
            >
                <MessageCircle size={20} aria-hidden="true" />
            </button>

            {isOpen && (
                <div className="chat-widget__panel" role="dialog" aria-modal="false">
                    <div className="chat-widget__header">
                        <div>
                            <p className="chat-widget__title">Онлайн туслах</p>
                            <p className="chat-widget__subtitle">Бид яг одоо хариулж байна</p>
                        </div>
                        <button type="button" className="chat-widget__close" onClick={toggleWindow}>
                            ×
                        </button>
                    </div>

                    <div className="chat-widget__body" ref={bodyRef}>
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`chat-widget__bubble chat-widget__bubble--${message.author}`}
                            >
                                {message.html ? (
                                    <span
                                        className="chat-widget__bubble-html"
                                        dangerouslySetInnerHTML={{__html: message.html}}
                                    />
                                ) : (
                                    message.text
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="chat-widget__quick">
                        {QUICK_QUESTIONS.map((question) => (
                            <button
                                type="button"
                                key={question}
                                className="chat-widget__suggestion"
                                onClick={() => handleQuickAsk(question)}
                            >
                                {question}
                            </button>
                        ))}
                    </div>

                    <div className="chat-widget__input">
                        <textarea
                            ref={inputRef}
                            value={input}
                            placeholder="Асуултаа энд бичнэ үү..."
                            onChange={(event) => setInput(event.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={2}
                        />
                        <button type="button" onClick={handleSend} disabled={!input.trim()}>
                            Илгээх
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatWidget;
