import { useState } from "react";
import { FiThumbsUp, FiMessageSquare, FiCheckCircle, FiClock } from "react-icons/fi";
import { timeAgo, getSubjectColor } from "../utils/helpers.js";
import axiosInstance from "../utils/axiosInstance.js";
import toast from "react-hot-toast";

const DoubtCard = ({ doubt, onUpdate, showAnswer = true }) => {
  const [showPeerForm, setShowPeerForm] = useState(false);
  const [peerAnswer, setPeerAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handlePeerAnswer = async () => {
    if (!peerAnswer.trim()) return;
    setSubmitting(true);
    try {
      await axiosInstance.post(`/doubts/${doubt._id}/peer-answer`, { content: peerAnswer });
      toast.success("Answer submitted!");
      setPeerAnswer("");
      setShowPeerForm(false);
      onUpdate?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (answerId) => {
    try {
      await axiosInstance.post(`/doubts/${doubt._id}/upvote`, { answerId });
      onUpdate?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="glass-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="avatar shrink-0">
            <div className="w-9 h-9 rounded-xl">
              <img src={doubt.askedBy?.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${doubt.askedBy?.name}`} alt={doubt.askedBy?.name} />
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-base-content">{doubt.askedBy?.name}</p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-medium ${getSubjectColor(doubt.subject)}`}>{doubt.subject}</span>
              <span className="text-xs text-base-content/40 flex items-center gap-1"><FiClock className="text-[10px]" />{timeAgo(doubt.createdAt)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {doubt.isResolved && (
            <span className="badge badge-success badge-sm gap-1"><FiCheckCircle />Resolved</span>
          )}
          {doubt.tags?.map((tag) => (
            <span key={tag} className="badge badge-ghost badge-sm">#{tag}</span>
          ))}
        </div>
      </div>

      {/* Question */}
      <div>
        <p className="text-base-content font-medium leading-relaxed">{doubt.question}</p>
      </div>

      {/* AI Answer */}
      {showAnswer && doubt.aiAnswer && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🤖</span>
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">AI Answer</span>
          </div>
          <div className={`markdown-content text-sm text-base-content/80 leading-relaxed ${!expanded ? "line-clamp-4" : ""}`}>
            {doubt.aiAnswer}
          </div>
          {doubt.aiAnswer.length > 200 && (
            <button onClick={() => setExpanded(!expanded)} className="text-xs text-primary mt-2 hover:underline">
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}

      {/* Peer Answers */}
      {doubt.peerAnswers?.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-base-content/60 uppercase tracking-wide flex items-center gap-1">
            <FiMessageSquare /> {doubt.peerAnswers.length} Peer Answer{doubt.peerAnswers.length !== 1 ? "s" : ""}
          </p>
          {doubt.peerAnswers.map((ans) => (
            <div key={ans._id} className="bg-base-300 rounded-xl p-3 flex gap-3">
              <div className="avatar shrink-0">
                <div className="w-7 h-7 rounded-lg">
                  <img src={ans.answeredBy?.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${ans.answeredBy?.name}`} alt="" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-base-content">{ans.answeredBy?.name}</span>
                  <span className="text-xs text-base-content/40">{timeAgo(ans.createdAt)}</span>
                </div>
                <p className="text-sm text-base-content/80 leading-relaxed">{ans.content}</p>
                <button onClick={() => handleUpvote(ans._id)} className="flex items-center gap-1 mt-2 text-xs text-base-content/50 hover:text-primary transition-colors">
                  <FiThumbsUp /> {ans.upvotes?.length || 0} upvotes
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 border-t border-white/10 pt-3">
        <button onClick={() => setShowPeerForm(!showPeerForm)} className="btn btn-ghost btn-xs gap-1 text-base-content/60 hover:text-primary">
          <FiMessageSquare /> Answer
        </button>
      </div>

      {/* Peer Answer Form */}
      {showPeerForm && (
        <div className="space-y-3">
          <textarea
            value={peerAnswer}
            onChange={(e) => setPeerAnswer(e.target.value)}
            placeholder="Share your answer or explanation..."
            rows={3}
            className="input-styled textarea textarea-bordered resize-none text-sm"
          />
          <div className="flex gap-2">
            <button onClick={handlePeerAnswer} disabled={submitting} className="btn btn-primary btn-sm">
              {submitting ? <span className="loading loading-spinner loading-xs" /> : "Submit Answer"}
            </button>
            <button onClick={() => setShowPeerForm(false)} className="btn btn-ghost btn-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoubtCard;
