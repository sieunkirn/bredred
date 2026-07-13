import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import type { ChatMessage } from "../types";
import { chatApi } from "../api";

const SUGGESTED = ["중복 몇 건?", "이민호 이력 조회", "미처리 건 요약"];

const formatTime = (d: Date) =>
  d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });

export function ChatbotWidget({ onOpenReview }: { onOpenReview?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && !initialized) {
      chatApi.getPreset()
        .then(setMessages)
        .catch(() => setError("챗봇 초기화에 실패했습니다."))
        .finally(() => setInitialized(true));
    }
  }, [open, initialized]);

  useEffect(() => {
    if (open) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      inputRef.current?.focus();
    }
  }, [open, messages]);

  const send = useCallback(async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || typing) return;
    setInput("");
    setError(null);
    setMessages(m => [...m, { role: "user", text, timestamp: new Date() }]);
    setTyping(true);
    try {
      const response = await chatApi.send({ message: text });
      setMessages(m => [...m, response]);
    } catch {
      setError("응답을 받지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setTyping(false);
    }
  }, [input, typing]);

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-5 sm:bottom-6 right-4 sm:right-6 z-50 w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-brand text-white shadow-xl shadow-brand/20 flex items-center justify-center hover:bg-brand-hover transition-all hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
        aria-label="AI 챗봇 열기"
      >
        {open ? <X size={22} /> : <Bot size={22} />}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
        )}
      </button>

      {open && (
        <div
          className="fixed bottom-[4.5rem] sm:bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[380px] flex flex-col bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
          style={{ maxHeight: "min(520px, calc(100vh - 7rem))" }}
        >
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border bg-[#2C1A0E]">
            <div className="w-9 h-9 rounded-xl bg-brand flex items-center justify-center flex-shrink-0">
              <Sparkles size={15} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-[#F7EEE8]">사랑 AI 비서</div>
              <div className="text-[10px] text-[#F7EEE8]/50 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                온라인 · 실시간 응답
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-[#F7EEE8]/40 hover:text-[#F7EEE8] transition-colors p-1">
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" style={{ minHeight: 0 }}>
            {!initialized && messages.length === 0 && (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 rounded-full border-2 border-brand/20 border-t-brand animate-spin" />
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                {msg.role === "ai" && (
                  <div className="w-7 h-7 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Sparkles size={12} className="text-brand" />
                  </div>
                )}
                <div className="max-w-[85%] space-y-2">
                  <div className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-brand text-white rounded-tr-md"
                      : "bg-muted text-foreground rounded-tl-md"
                  }`}>
                    {msg.text.split("**").map((part, pi) =>
                      pi % 2 === 1 ? <strong key={pi}>{part}</strong> : <span key={pi}>{part}</span>
                    )}
                  </div>
                  {msg.table && (
                    <div className="rounded-xl border border-border overflow-hidden text-xs shadow-sm">
                      <div className="bg-muted/40">
                        <div className="flex border-b border-border overflow-x-auto">
                          {msg.table.headers.map(h => (
                            <div key={h} className="flex-1 min-w-[60px] px-2.5 py-1.5 font-semibold text-muted-foreground text-[10px] uppercase tracking-wide">{h}</div>
                          ))}
                        </div>
                        {msg.table.rows.map((row, ri) => (
                          <div key={ri} className={`flex ${ri % 2 ? "bg-white" : ""}`}>
                            {row.map((cell, ci) => (
                              <div key={ci} className="flex-1 min-w-[60px] px-2.5 py-1.5 text-[10px] text-foreground font-mono truncate">{cell}</div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {msg.links && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.links.map(link => (
                        <button
                          key={link.id}
                          onClick={() => onOpenReview?.(link.id)}
                          className="text-[10px] px-2.5 py-1 rounded-full bg-accent border border-brand/20 text-brand font-medium hover:bg-brand hover:text-white transition-colors"
                        >
                          {link.label} →
                        </button>
                      ))}
                    </div>
                  )}
                  <div className={`text-[9px] text-muted-foreground/60 ${msg.role === "user" ? "text-right" : ""}`}>
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                  <Sparkles size={12} className="text-brand" />
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-md px-3.5 py-2.5 flex items-center gap-1">
                  {[0, 1, 2].map(i => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}
            {error && (
              <p className="text-xs text-red-600 text-center">{error}</p>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
            {SUGGESTED.map(q => (
              <button
                key={q}
                onClick={() => send(q)}
                disabled={typing}
                className="flex-shrink-0 text-[10px] px-2.5 py-1 rounded-full border border-border text-muted-foreground hover:border-brand hover:text-brand transition-colors bg-card whitespace-nowrap disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="px-3 pb-3">
            <div className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && send()}
                placeholder="사랑 AI에게 무엇이든 물어보세요..."
                className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none min-w-0"
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || typing}
                className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center disabled:opacity-40 hover:bg-brand-hover transition-colors flex-shrink-0"
              >
                <Send size={13} className="text-white" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
