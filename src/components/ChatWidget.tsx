import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X, Briefcase } from "lucide-react";

// TODO: replace with the real WhatsApp number, digits only, country code first (e.g. "2348012345678")
const WHATSAPP_NUMBER = "YOUR_WHATSAPP_NUMBER";
const WHATSAPP_MESSAGE = "hey lambert, I found your portfolio and I'd like to talk about a project.";

type Message = { role: "user" | "assistant"; content: string };

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12.04 2c-5.523 0-10 4.477-10 10 0 1.766.46 3.492 1.334 5.012L2 22l5.126-1.345A9.958 9.958 0 0 0 12.04 22c5.523 0 10-4.477 10-10s-4.477-10-10-10zm0 18.2a8.16 8.16 0 0 1-4.166-1.14l-.299-.177-3.043.799.812-2.966-.194-.304A8.19 8.19 0 1 1 20.23 12.2c0 4.522-3.678 8.2-8.19 8.2z" />
    </svg>
  );
}

function ChatPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "hey — I'm lambert's portfolio assistant. ask me about his projects, stack, or how to get in touch." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    setError(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error(data?.error || "chat failed");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      className="fixed bottom-24 right-4 z-[60] flex h-[70vh] max-h-[560px] w-[calc(100%-32px)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/95 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:bottom-6 sm:right-24"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-foreground" />
          <p className="text-sm font-medium text-foreground">ask lambert's ai</p>
        </div>
        <button onClick={onClose} aria-label="Close chat" className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
              m.role === "user"
                ? "ml-auto bg-foreground text-background"
                : "bg-white/5 text-foreground/90"
            }`}
          >
            {m.content}
          </div>
        ))}
        {sending && (
          <div className="max-w-[85%] rounded-xl bg-white/5 px-3 py-2 text-sm text-muted-foreground">
            thinking…
          </div>
        )}
        {error && (
          <p className="text-xs text-red-400">
            something went wrong — try again, or use the "hire me" button to reach lambert directly.
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-white/10 p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          placeholder="ask about his projects, stack…"
          className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={send}
          disabled={sending || !input.trim()}
          aria-label="Send"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-foreground text-background disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function ChatWidget() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <>
      <AnimatePresence>{chatOpen && <ChatPanel onClose={() => setChatOpen(false)} />}</AnimatePresence>

      <div className="fixed bottom-24 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6">
        <AnimatePresence>
          {menuOpen && !chatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="flex flex-col items-end gap-2"
            >
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-black/90 py-2.5 pl-4 pr-5 text-sm text-foreground shadow-lg backdrop-blur-md hover:border-white/20"
              >
                <Briefcase className="h-4 w-4" />
                hire me
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              </a>
              <button
                onClick={() => {
                  setChatOpen(true);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-black/90 py-2.5 pl-4 pr-5 text-sm text-foreground shadow-lg backdrop-blur-md hover:border-white/20"
              >
                <MessageCircle className="h-4 w-4" />
                chat with ai
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => {
            if (chatOpen) {
              setChatOpen(false);
            } else {
              setMenuOpen((v) => !v);
            }
          }}
          whileTap={{ scale: 0.92 }}
          aria-label={menuOpen || chatOpen ? "Close menu" : "Open contact menu"}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-foreground text-background shadow-[0_10px_30px_rgba(255,255,255,0.15)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {menuOpen || chatOpen ? (
              <motion.span key="x" initial={{ rotate: -45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 45, opacity: 0 }}>
                <X className="h-5 w-5" />
              </motion.span>
            ) : (
              <motion.span key="msg" initial={{ rotate: 45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -45, opacity: 0 }}>
                <MessageCircle className="h-5 w-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </>
  );
}
