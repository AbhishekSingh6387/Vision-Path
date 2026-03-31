import { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance.js";
import toast from "react-hot-toast";
import { FiX, FiPlus, FiTrash2, FiUpload, FiVideo } from "react-icons/fi";

const ManageLecturesModal = ({ courseId, onClose, onLectureChange }) => {
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", isPreview: false });
  const [video, setVideo] = useState(null);
  const [pdf, setPdf] = useState(null);

  const loadLectures = async () => {
    try {
      const res = await axiosInstance.get(`/courses/${courseId}/lectures`);
      setLectures(res.data.data || []);
    } catch (err) {
      toast.error("Failed to load lectures");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) loadLectures();
  }, [courseId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!video) {
      return toast.error("Video is required");
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("video", video);
      if (pdf) fd.append("pdf", pdf);
      
      await axiosInstance.post(`/courses/${courseId}/lectures`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("Lecture created successfully");
      setShowForm(false);
      setForm({ title: "", description: "", isPreview: false });
      setVideo(null);
      setPdf(null);
      loadLectures();
      if (onLectureChange) onLectureChange();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (lecId) => {
    if (!window.confirm("Delete this lecture?")) return;
    try {
      await axiosInstance.delete(`/lectures/${lecId}`);
      toast.success("Lecture deleted");
      loadLectures();
      if (onLectureChange) onLectureChange();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-base-200 w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col h-[85vh] overflow-hidden relative">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/10 bg-base-300">
          <h2 className="text-xl font-bold">Manage Lectures</h2>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle relative group">
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Create Lecture Form */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Add New Lecture</h3>
              <button onClick={() => setShowForm(!showForm)} className="btn btn-sm btn-primary-gradient gap-2 rounded-xl">
                {showForm ? <FiX /> : <FiPlus />} {showForm ? "Cancel" : "Add Lecture"}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up">
                <div className="md:col-span-2">
                  <label className="label"><span className="label-text">Title *</span></label>
                  <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input-styled" placeholder="Lecture Title" required />
                </div>
                <div className="md:col-span-2">
                  <label className="label"><span className="label-text">Description</span></label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="input-styled textarea textarea-bordered resize-none" placeholder="Description..." rows={2} />
                </div>
                <div>
                  <label className="label"><span className="label-text">Video File *</span></label>
                  <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-white/10 hover:border-primary/50 transition-colors">
                    <FiVideo className="text-base-content/40" />
                    <span className="text-sm text-base-content/60 truncate">{video ? video.name : "Select Video..."}</span>
                    <input type="file" accept="video/*" onChange={(e) => setVideo(e.target.files[0])} className="hidden" />
                  </label>
                </div>
                <div>
                  <label className="label"><span className="label-text">Resource PDF (Optional)</span></label>
                  <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-white/10 hover:border-primary/50 transition-colors">
                    <FiUpload className="text-base-content/40" />
                    <span className="text-sm text-base-content/60 truncate">{pdf ? pdf.name : "Select PDF..."}</span>
                    <input type="file" accept="application/pdf" onChange={(e) => setPdf(e.target.files[0])} className="hidden" />
                  </label>
                </div>
                <div className="md:col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="is-preview" checked={form.isPreview} onChange={(e) => setForm({ ...form, isPreview: e.target.checked })} className="checkbox checkbox-primary checkbox-sm" />
                  <label htmlFor="is-preview" className="text-sm cursor-pointer">Make this a preview lecture (free to watch)</label>
                </div>
                <div className="md:col-span-2 pt-2">
                  <button type="submit" disabled={submitting} className="btn btn-primary rounded-xl gap-2 w-full max-w-xs">
                    {submitting ? <span className="loading loading-spinner loading-sm" /> : "Upload Lecture"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* List existing lectures */}
          <div>
            <h3 className="text-lg font-bold mb-4">Course Curriculum</h3>
            {loading ? (
              <div className="flex justify-center p-10"><span className="loading loading-spinner text-primary" /></div>
            ) : lectures.length === 0 ? (
              <div className="text-center p-10 glass-card text-base-content/50">No lectures added yet.</div>
            ) : (
              <div className="space-y-3">
                {lectures.map((lec, index) => (
                  <div key={lec._id} className="glass-card p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-lg bg-base-300 flex items-center justify-center font-bold text-lg border border-white/5">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-base-content">{lec.title} {lec.isPreview && <span className="badge badge-sm badge-outline badge-primary ml-2">Preview</span>}</h4>
                        <p className="text-xs text-base-content/50 mt-1 line-clamp-1">{lec.description || "No description"}</p>
                        {lec.resources?.length > 0 && (
                          <div className="flex items-center gap-2 mt-2">
                            {lec.resources.map((r, i) => (
                              <a href={r.url} target="_blank" rel="noreferrer" key={i} className="text-xs text-secondary hover:underline flex items-center gap-1">
                                <FiUpload className="text-[10px]" /> {r.name}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end md:self-auto">
                      <a href={lec.videoUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm rounded-xl">Watch</a>
                      <button onClick={() => handleDelete(lec._id)} className="btn btn-ghost btn-sm text-error rounded-xl"><FiTrash2 /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageLecturesModal;
