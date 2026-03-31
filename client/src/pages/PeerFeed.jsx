import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoubtFeed } from "../redux/slices/doubtSlice.js";
import DoubtCard from "../components/DoubtCard.jsx";
import Loader from "../components/Loader.jsx";
import { FiSearch, FiFilter, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";

const SUBJECTS = ["All", "Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science", "History", "Economics", "General"];

const PeerFeed = () => {
  const dispatch = useDispatch();
  const { feed, feedTotal, loading } = useSelector((s) => s.doubts);
  const { isLoggedIn } = useSelector((s) => s.auth);
  const [subject, setSubject] = useState("All");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(1);

  const load = () => {
    const params = { page, limit: 10 };
    if (subject !== "All") params.subject = subject;
    if (tag) params.tag = tag;
    dispatch(fetchDoubtFeed(params));
  };

  useEffect(() => { load(); }, [subject, page]);

  return (
    <div className="min-h-screen bg-base-300">
      {/* Header */}
      <div className="hero-gradient border-b border-white/10 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-black gradient-text mb-2">Peer Learning Feed</h1>
          <p className="text-base-content/50 mb-6">Real students helping real students — knowledge shared is knowledge multiplied</p>
          {!isLoggedIn && (
            <Link to="/register" className="btn btn-primary-gradient rounded-xl px-6">Join & Start Helping</Link>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <div className="flex gap-2 flex-wrap">
            {SUBJECTS.map((s) => (
              <button key={s} onClick={() => { setSubject(s); setPage(1); }}
                className={`btn btn-sm rounded-xl border ${subject === s ? "btn-primary border-primary" : "btn-ghost border-white/10"}`}>
                {s}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-base-content/40">{feedTotal} questions</span>
          </div>
        </div>

        {/* Feed */}
        {loading ? (
          <Loader />
        ) : feed.length > 0 ? (
          <div className="space-y-4">
            {feed.map((doubt) => (
              <DoubtCard key={doubt._id} doubt={doubt} onUpdate={load} />
            ))}

            {/* Pagination */}
            <div className="flex justify-center gap-2 pt-4">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost btn-sm">← Prev</button>
              <span className="btn btn-ghost btn-sm no-animation">Page {page}</span>
              <button disabled={feed.length < 10} onClick={() => setPage(page + 1)} className="btn btn-ghost btn-sm">Next →</button>
            </div>
          </div>
        ) : (
          <div className="glass-card p-16 text-center">
            <span className="text-6xl mb-4 block">💬</span>
            <h3 className="text-xl font-bold text-base-content mb-2">No doubts yet</h3>
            <p className="text-base-content/50 text-sm mb-5">Be the first to ask a question in {subject !== "All" ? subject : "the community"}!</p>
            {isLoggedIn ? (
              <Link to="/ai-chat" className="btn btn-primary btn-sm">Ask AI Tutor</Link>
            ) : (
              <Link to="/register" className="btn btn-primary btn-sm">Join VisionPath</Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PeerFeed;
