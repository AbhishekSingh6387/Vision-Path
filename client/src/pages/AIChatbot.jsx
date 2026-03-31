import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FiSend, FiTrash2, FiZap, FiUser } from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi2";

const SUBJECTS = ["General", "Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science", "History", "Economics"];

const renderMarkdown = (text) => {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/^### (.*$)/gm, "<h3>$1</h3>")
    .replace(/^## (.*$)/gm, "<h2>$1</h2>")
    .replace(/^# (.*$)/gm, "<h1>$1</h1>")
    .replace(/^\- (.*$)/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>\n?)+/g, "<ul>$&</ul>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br/>");
};

const AIChatbot = () => {
  const { user } = useSelector((s) => s.auth);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hi ${user?.name?.split(" ")[0] || "there"}! 👋 I'm **VisionPath AI**, your personal tutor powered by Grok. Ask me anything — no question is too basic or too hard. I'm here to help you understand, not judge! 🎓`,
    },
  ]);
  const [input, setInput] = useState("");
  const [subject, setSubject] = useState("General");
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const askDoubt = async () => {
    if (!input.trim() || isStreaming) return;
    const question = input.trim();

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/doubts/ask-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ question, subject }),
      });

      if (!response.ok) throw new Error("Failed to get AI response");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "", streaming: true }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter((l) => l.startsWith("data:"));
        for (const line of lines) {
          const data = line.replace("data: ", "").trim();
          if (data === "[DONE]") break;
          try {
            const { text } = JSON.parse(data);
            if (text) {
              aiText += text;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: aiText, streaming: true };
                return updated;
              });
            }
          } catch {}
        }
      }

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: aiText, streaming: false };
        return updated;
      });
    } catch (error) {
      toast.error("Failed to get AI response. Check your connection.");
      setMessages((prev) => prev.filter((_, i) => i !== prev.length - 1));
    } finally {
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: "assistant",
      content: `Chat cleared! Ask me anything, ${user?.name?.split(" ")[0] || "friend"} 😊`,
    }]);
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-base-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-base-200 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-primary/30">
            <HiAcademicCap className="text-white text-lg" />
          </div>
          <div>
            <h1 className="font-bold text-base-content text-sm">VisionPath AI Tutor</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-xs text-base-content/50">{isStreaming ? "Thinking..." : "Ready to help"}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="select select-bordered select-sm bg-base-300 border-white/10 text-xs">
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button onClick={clearChat} className="btn btn-ghost btn-sm btn-circle text-base-content/40 hover:text-error" title="Clear chat">
            <FiTrash2 />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-xl gradient-bg flex items-center justify-center shrink-0 mt-1 shadow-md shadow-primary/20">
                  <HiAcademicCap className="text-white text-sm" />
                </div>
              )}

              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-primary text-white rounded-tr-sm"
                  : "bg-base-200 text-base-content border border-white/10 rounded-tl-sm"
              }`}>
                {msg.role === "assistant" ? (
                  <div
                    className={`markdown-content text-sm leading-relaxed ${msg.streaming ? "typing-cursor" : ""}`}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) || (msg.streaming ? " " : "...") }}
                  />
                ) : (
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                )}
              </div>

              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-xl bg-base-200 border border-white/10 flex items-center justify-center shrink-0 mt-1 overflow-hidden">
                  {user?.avatar?.url ? <img src={user.avatar.url} alt="" className="w-full h-full object-cover" /> : <FiUser className="text-base-content/50 text-sm" />}
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="shrink-0 bg-base-200 border-t border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              id="ai-chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askDoubt(); } }}
              placeholder="Ask your doubt... (Enter to send, Shift+Enter for new line)"
              rows={2}
              disabled={isStreaming}
              className="input-styled textarea textarea-bordered w-full resize-none text-sm pr-4 leading-relaxed"
            />
          </div>
          <button
            id="ai-chat-send"
            onClick={askDoubt}
            disabled={!input.trim() || isStreaming}
            className="btn btn-primary-gradient rounded-xl h-auto px-5 self-end gap-2"
          >
            {isStreaming ? <span className="loading loading-spinner loading-sm" /> : <><FiSend /><span className="hidden sm:inline">Send</span></>}
          </button>
        </div>
        <p className="text-center text-xs text-base-content/30 mt-2 max-w-4xl mx-auto">
          <FiZap className="inline mr-1 text-warning" />Powered by Groq AI · Your doubts are saved for future reference
        </p>
      </div>
    </div>
  );
};

export default AIChatbot;
