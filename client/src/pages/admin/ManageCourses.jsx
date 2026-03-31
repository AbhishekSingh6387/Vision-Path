import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../../utils/axiosInstance.js";
import Loader from "../../components/Loader.jsx";
import toast from "react-hot-toast";
import { FiPlus, FiEdit3, FiTrash2, FiEye, FiToggleLeft, FiToggleRight, FiX, FiUpload, FiList } from "react-icons/fi";
import { formatPrice, formatDate } from "../../utils/helpers.js";
import ManageLecturesModal from "../../components/ManageLecturesModal.jsx";

const CATEGORIES = ["Web Development", "Mobile Development", "Data Science", "Machine Learning", "DevOps", "Design", "Mathematics", "Physics", "Chemistry", "Biology", "English", "Business", "Finance", "Other"];
const LEVELS = ["beginner", "intermediate", "advanced"];

const ManageCourses = () => {
  const { user } = useSelector((s) => s.auth);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [form, setForm] = useState({ 
    title: "", 
    description: "", 
    category: "Web Development", 
    price: 0, 
    level: "beginner", 
    language: "English", 
    isFree: false,
    instructorId: "",
    isPublished: true
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

  const load = async () => {
    try {
      const res = await axiosInstance.get("/courses", { params: { limit: 50, page: 1, adminView: "true" } });
      setCourses(res.data.data.courses || []);
    } catch (err) { toast.error("Failed to load courses"); }
    finally { setLoading(false); }
  };

  const loadInstructors = async () => {
    if (user?.role !== "admin") return;
    try {
      const res = await axiosInstance.get("/users/admin/all", { params: { role: "instructor", limit: 100 } });
      setInstructors(res.data.data.users || []);
    } catch (err) { console.error("Could not fetch instructors"); }
  };

  useEffect(() => { load(); loadInstructors(); }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (thumbnail) fd.append("thumbnail", thumbnail);
      await axiosInstance.post("/courses", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Course created!");
      setShowForm(false);
      setForm({ 
        title: "", 
        description: "", 
        category: "Web Development", 
        price: 0, 
        level: "beginner", 
        language: "English", 
        isFree: false,
        instructorId: "",
        isPublished: true
      });
      setThumbnail(null);
      setThumbnailPreview("");
      load();
    } catch (err) { toast.error(err.response?.data?.message || err.message); }
    finally { setSubmitting(false); }
  };

  const handleTogglePublish = async (course) => {
    try {
      await axiosInstance.put(`/courses/${course._id}`, { isPublished: !course.isPublished });
      toast.success(course.isPublished ? "Course unpublished" : "Course published!");
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course? This action cannot be undone.")) return;
    try {
      await axiosInstance.delete(`/courses/${id}`);
      toast.success("Course deleted");
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleThumb = (e) => {
    const file = e.target.files[0];
    if (file) { setThumbnail(file); setThumbnailPreview(URL.createObjectURL(file)); }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="min-h-screen bg-base-300 px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black gradient-text">
              {user?.role === "admin" ? "Manage Courses" : "Instructor Panel"}
            </h1>
            <p className="text-base-content/50 text-sm mt-1">{courses.length} total courses</p>
          </div>
          <button id="create-course-btn" onClick={() => {
            setShowForm(!showForm);
            if (!showForm) {
              setForm(f => ({ ...f, instructorId: user?.role === "admin" ? "" : user._id }));
            }
          }}
            className="btn btn-primary-gradient rounded-xl gap-2">
            {showForm ? <FiX /> : <FiPlus />} {showForm ? "Cancel" : "Create Course"}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="glass-card p-6 mb-8 animate-slide-up">
            <h2 className="font-bold text-base-content mb-5">New Course</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="label"><span className="label-text text-sm font-medium">Title *</span></label>
                <input type="text" value={form.title} tobacco="true" onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Course title" className="input-styled text-sm" required />
              </div>
              <div className="md:col-span-2">
                <label className="label"><span className="label-text text-sm font-medium">Description *</span></label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Course description..." rows={3} className="input-styled textarea textarea-bordered resize-none text-sm" required />
              </div>
              
              {user?.role === "admin" && (
                <div className="md:col-span-2 border-b border-white/5 pb-4 mb-2">
                   <label className="label"><span className="label-text text-sm font-bold text-primary">Assign Instructor * (Admin Only)</span></label>
                   <select value={form.instructorId} onChange={(e) => setForm({ ...form, instructorId: e.target.value })}
                    className="select select-bordered input-styled text-sm w-full" required>
                    <option value="">Select an Instructor...</option>
                    <option value={user._id}>Myself (Admin)</option>
                    {instructors.map(ins => (
                      <option key={ins._id} value={ins._id}>{ins.name} ({ins.email})</option>
                    ))}
                   </select>
                </div>
              )}

              <div>
                <label className="label"><span className="label-text text-sm font-medium">Category</span></label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="select select-bordered input-styled text-sm">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text text-sm font-medium">Level</span></label>
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}
                  className="select select-bordered input-styled text-sm capitalize">
                  {LEVELS.map((l) => <option key={l} className="capitalize">{l}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text text-sm font-medium">Price (₹)</span></label>
                <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  disabled={form.isFree} className="input-styled text-sm" />
              </div>
              <div>
                <label className="label"><span className="label-text text-sm font-medium">Language</span></label>
                <input type="text" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}
                  className="input-styled text-sm" />
              </div>
              
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="is-free" checked={form.isFree} onChange={(e) => setForm({ ...form, isFree: e.target.checked, price: 0 })} className="checkbox checkbox-primary checkbox-sm" />
                  <label htmlFor="is-free" className="text-sm text-base-content/70 cursor-pointer">Free Course</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="is-pub" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="checkbox checkbox-secondary checkbox-sm" />
                  <label htmlFor="is-pub" className="text-sm font-bold text-secondary cursor-pointer">Publish Immediately</label>
                </div>
              </div>

              <div>
                <label className="label"><span className="label-text text-sm font-medium">Thumbnail</span></label>
                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-white/10 hover:border-primary/50 transition-colors">
                  <FiUpload className="text-base-content/40" />
                  <span className="text-sm text-base-content/60">{thumbnail ? thumbnail.name : "Choose image..."}</span>
                  <input type="file" accept="image/*" onChange={handleThumb} className="hidden" />
                </label>
                {thumbnailPreview && <img src={thumbnailPreview} alt="" className="mt-2 h-20 rounded-lg object-cover" />}
              </div>
              <div className="md:col-span-2 flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="btn btn-primary rounded-xl gap-2">
                  {submitting ? <span className="loading loading-spinner loading-sm" /> : <FiPlus />} Create Course
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost rounded-xl">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Courses Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full text-sm">
              <thead className="bg-base-200">
                <tr className="text-base-content/60 text-xs uppercase tracking-wide">
                  <th>Course</th><th>Category</th><th>Price</th><th>Students</th><th>Lectures</th><th>Status</th><th>Created</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? courses.map((c) => (
                  <tr key={c._id} className="hover:bg-base-200/50 transition-colors">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                          {c.thumbnail?.url ? <img src={c.thumbnail.url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full gradient-bg flex items-center justify-center text-lg">📚</div>}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-base-content truncate max-w-[160px]">{c.title}</p>
                          <p className="text-xs text-base-content/40">{c.instructor?.name || "Unknown"}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-ghost badge-sm">{c.category}</span></td>
                    <td className="font-semibold text-success">{formatPrice(c.price)}</td>
                    <td>{c.enrolledStudents?.length || 0}</td>
                    <td>{c.lectures?.length || 0}</td>
                    <td>
                      <button onClick={() => handleTogglePublish(c)} className={`flex items-center gap-1 text-xs font-medium ${c.isPublished ? "text-success" : "text-base-content/40"}`}>
                        {c.isPublished ? <FiToggleRight className="text-lg" /> : <FiToggleLeft className="text-lg" />}
                        {c.isPublished ? "Live" : "Draft"}
                      </button>
                    </td>
                    <td className="text-base-content/40 text-xs">{formatDate(c.createdAt)}</td>
                    <td>
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => setSelectedCourse(c._id)} className="btn btn-ghost btn-xs btn-circle text-primary" title="Manage Lectures">
                          <FiList />
                        </button>
                        <a href={`/courses/${c._id}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-xs btn-circle"><FiEye /></a>
                        <button onClick={() => handleDelete(c._id)} className="btn btn-ghost btn-xs btn-circle text-error"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={7} className="text-center py-10 text-base-content/40">No courses found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {selectedCourse && (
        <ManageLecturesModal courseId={selectedCourse} onClose={() => setSelectedCourse(null)} onLectureChange={load} />
      )}
    </div>
  );
};

export default ManageCourses;
