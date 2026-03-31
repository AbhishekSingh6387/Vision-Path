import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance.js";
import LecturePlayer from "../components/LecturePlayer.jsx";
import NoteEditor from "../components/NoteEditor.jsx";
import DoubtCard from "../components/DoubtCard.jsx";
import Loader from "../components/Loader.jsx";
import toast from "react-hot-toast";
import { FiList, FiEdit3, FiMessageCircle, FiChevronLeft, FiChevronRight, FiCheck, FiMenu } from "react-icons/fi";

const TABS = ["Notes", "Doubts", "Resources"];

const CourseLearning = () => {
  const { courseId } = useParams();
  const [lectures, setLectures] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("Notes");
  const [doubts, setDoubts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  const currentLecture = lectures[currentIdx];

  useEffect(() => {
    const loadLectures = async () => {
      try {
        const res = await axiosInstance.get(`/courses/${courseId}/lectures`);
        setLectures(res.data.data || []);
      } catch (err) {
        toast.error("Failed to load lectures");
      } finally { setLoading(false); }
    };
    loadLectures();
  }, [courseId]);

  useEffect(() => {
    if (activeTab === "Doubts") loadDoubts();
  }, [activeTab]);

  const loadDoubts = async () => {
    try {
      const res = await axiosInstance.get(`/doubts/my`);
      setDoubts(res.data.data || []);
    } catch (err) {}
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="flex h-[calc(100vh-64px)] bg-base-300 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-72" : "w-0"} transition-all duration-300 overflow-hidden border-r border-white/10 bg-base-200 flex flex-col`}>
        <div className="p-4 border-b border-white/10">
          <h2 className="font-bold text-sm text-base-content">Course Content</h2>
          <p className="text-xs text-base-content/50 mt-0.5">{lectures.length} lectures</p>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {lectures.map((lec, i) => (
            <button key={lec._id} onClick={() => setCurrentIdx(i)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:bg-white/5 ${i === currentIdx ? "bg-primary/15 border-l-2 border-primary" : "border-l-2 border-transparent"}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${i === currentIdx ? "bg-primary text-white" : "bg-base-300 text-base-content/50"}`}>
                {i < currentIdx ? <FiCheck className="text-success" /> : i + 1}
              </div>
              <span className={`text-xs font-medium leading-snug ${i === currentIdx ? "text-primary" : "text-base-content/70"}`}>{lec.title}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-base-200 shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="btn btn-ghost btn-xs btn-circle"><FiMenu /></button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-base-content truncate">{currentLecture?.title || "Select a lecture"}</p>
          </div>
          <div className="flex gap-1">
            <button disabled={currentIdx === 0} onClick={() => setCurrentIdx(currentIdx - 1)} className="btn btn-ghost btn-xs gap-1"><FiChevronLeft />Prev</button>
            <button disabled={currentIdx === lectures.length - 1} onClick={() => setCurrentIdx(currentIdx + 1)} className="btn btn-ghost btn-xs gap-1">Next<FiChevronRight /></button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Video */}
          <div className="flex-1 overflow-y-auto p-4">
            <LecturePlayer videoUrl={currentLecture?.videoUrl} title={currentLecture?.title} />
            {currentLecture?.description && (
              <div className="glass-card p-5 mt-4">
                <h3 className="font-semibold text-sm text-base-content mb-2">About this lecture</h3>
                <p className="text-sm text-base-content/70 leading-relaxed">{currentLecture.description}</p>
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="w-80 border-l border-white/10 flex flex-col bg-base-200 hidden lg:flex">
            {/* Tabs */}
            <div className="flex border-b border-white/10">
              {TABS.map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3 text-xs font-semibold transition-colors ${activeTab === tab ? "text-primary border-b-2 border-primary bg-primary/5" : "text-base-content/50 hover:text-base-content"}`}>
                  {tab === "Notes" && <FiEdit3 className="inline mr-1" />}
                  {tab === "Doubts" && <FiMessageCircle className="inline mr-1" />}
                  {tab === "Resources" && <FiList className="inline mr-1" />}
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === "Notes" && (
                <NoteEditor courseId={courseId} lectureId={currentLecture?._id} />
              )}

              {activeTab === "Doubts" && (
                <div className="space-y-3">
                  {doubts.length > 0 ? (
                    doubts.map((d) => <DoubtCard key={d._id} doubt={d} showAnswer={false} onUpdate={loadDoubts} />)
                  ) : (
                    <div className="text-center py-8">
                      <span className="text-4xl mb-2 block">🤔</span>
                      <p className="text-sm text-base-content/50">No doubts yet. Go ask your AI tutor!</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "Resources" && (
                <div className="space-y-2">
                  {currentLecture?.resources?.length > 0 ? (
                    currentLecture.resources.map((r, i) => (
                      <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 rounded-xl bg-base-300 hover:bg-primary/10 transition-colors text-sm text-primary">
                        📎 {r.name}
                      </a>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <span className="text-4xl mb-2 block">📂</span>
                      <p className="text-sm text-base-content/50">No resources for this lecture</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseLearning;
