import { useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send, Sparkles, X } from "lucide-react";
import { askAssistant } from "@/lib/server-fns";

const STARTERS = [
  "I need to dig a foundation for a 4-bedroom house in Polokwane",
  "I need a borehole on my farm",
  "What machine suits a 200 m gravel driveway?",
];

export default function AssistantPanel() {
  const ask = useServerFn(askAssistant);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // Lifted above the fixed booking bar on screens that carry one.
  const raised = pathname.startsWith("/book/") || /^\/machinery\/[^/]+$/.test(pathname);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Tell me about your site and what you need to do. I can suggest machinery, estimate rental costs and point you to the right Kimopax service.",
      recommendations: [],
    },
  ]);
  const scroller = useRef(null);

  const send = async (text) => {
    const message = (text || input).trim();
    if (!message || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: message, recommendations: [] }]);
    setBusy(true);
    try {
      const result = await ask({ data: { message } });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: result.reply, recommendations: result.recommendations || [] },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "I could not reach the assistant just now. Please try again.", recommendations: [] },
      ]);
    } finally {
      setBusy(false);
      requestAnimationFrame(() => {
        if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
      });
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open the Kimopax project assistant"
          className={`fixed ${raised ? "bottom-[156px]" : "bottom-[92px]"} right-[calc(50%-224px)] z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-float transition-all active:scale-95 max-[520px]:right-5 md:bottom-6 md:right-6`}
        >
          <Sparkles className="h-5 w-5" strokeWidth={2} />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 backdrop-blur-sm md:justify-end md:p-6">
          <div className="flex h-[86vh] w-full max-w-[480px] flex-col rounded-t-[28px] bg-white shadow-2xl md:h-[min(720px,85vh)] md:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-navy">Project assistant</p>
                  <p className="text-[9.5px] text-ink/40">Preliminary guidance only</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-ink/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {messages.map((message, index) => (
                <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
                      message.role === "user" ? "bg-navy text-white" : "bg-sand text-ink/80"
                    }`}
                  >
                    <p className="whitespace-pre-line">{message.text}</p>
                    {message.recommendations?.length > 0 && (
                      <div className="mt-2.5 space-y-1.5">
                        {message.recommendations.map((rec) => (
                          <Link
                            key={rec.machinery_id}
                            to="/machinery/$machineryId"
                            params={{ machineryId: rec.machinery_id }}
                            onClick={() => setOpen(false)}
                            className="block rounded-xl bg-white px-3 py-2 text-[11px] font-medium text-navy shadow-soft"
                          >
                            {rec.name}
                            <span className="mt-0.5 block text-[10px] font-normal text-ink/50">{rec.reason}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-2 text-[11px] text-ink/40">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking through your site
                </div>
              )}
              {messages.length === 1 && (
                <div className="space-y-1.5 pt-1">
                  {STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => send(starter)}
                      className="block w-full rounded-xl border border-black/5 px-3 py-2 text-left text-[11px] text-ink/60"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-black/5 px-4 py-3"
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Describe your project or machinery need"
                maxLength={600}
                className="h-11 flex-1 rounded-full bg-sand px-4 text-[12px] text-navy outline-none placeholder:text-ink/35"
              />
              <button
                type="submit"
                disabled={busy}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-white disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}