import { useState } from "react";
import { FiSave, FiTrash2, FiEdit3, FiX, FiTag } from "react-icons/fi";
import axiosInstance from "../utils/axiosInstance.js";
import { useDispatch } from "react-redux";
import { addNote, updateNoteInStore, removeNote } from "../redux/slices/noteSlice.js";
import toast from "react-hot-toast";

const NOTE_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#06b6d4", "#10b981", "#f59e0b"];

const NoteEditor = ({ note = null, courseId, lectureId, onClose }) => {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [color, setColor] = useState(note?.color || NOTE_COLORS[0]);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState(note?.tags || []);
  const [saving, setSaving] = useState(false);
  const dispatch = useDispatch();

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required");
      return;
    }
    setSaving(true);
    try {
      if (note) {
        const res = await axiosInstance.put(`/users/notes/${note._id}`, { title, content, color, tags });
        dispatch(updateNoteInStore(res.data.data));
        toast.success("Note updated!");
      } else {
        const res = await axiosInstance.post("/users/notes", {
          title, content, color,
          tags: JSON.stringify(tags),
          courseId: courseId || undefined,
          lectureId: lectureId || undefined,
        });
        dispatch(addNote(res.data.data));
        toast.success("Note saved!");
      }
      onClose?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!note) return;
    try {
      await axiosInstance.delete(`/users/notes/${note._id}`);
      dispatch(removeNote(note._id));
      toast.success("Note deleted");
      onClose?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagInput("");
    }
  };

  return (
    <div className="glass-card p-5 space-y-4" style={{ borderLeftColor: color, borderLeftWidth: "3px" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiEdit3 className="text-primary" />
          <span className="font-semibold text-sm">{note ? "Edit Note" : "New Note"}</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Color picker */}
          <div className="flex gap-1">
            {NOTE_COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${color === c ? "border-white scale-110" : "border-transparent"}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          {onClose && (
            <button onClick={onClose} className="btn btn-ghost btn-xs btn-circle"><FiX /></button>
          )}
        </div>
      </div>

      {/* Title */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note title..."
        className="input-styled text-sm"
      />

      {/* Content */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your notes here... markdown is supported"
        rows={6}
        className="input-styled textarea textarea-bordered resize-none text-sm leading-relaxed"
      />

      {/* Tags */}
      <div>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTag()}
            placeholder="Add tag and press Enter..."
            className="input-styled text-xs flex-1"
          />
          <button onClick={addTag} className="btn btn-ghost btn-sm"><FiTag /></button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((t) => (
              <span key={t} className="badge badge-ghost badge-sm gap-1 cursor-pointer" onClick={() => setTags(tags.filter((x) => x !== t))}>
                #{t} <FiX className="text-[10px]" />
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
        <button onClick={handleSave} disabled={saving} className="btn btn-primary btn-sm gap-2 flex-1">
          {saving ? <span className="loading loading-spinner loading-xs" /> : <FiSave />}
          {note ? "Update" : "Save Note"}
        </button>
        {note && (
          <button onClick={handleDelete} className="btn btn-error btn-outline btn-sm gap-1">
            <FiTrash2 /> Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default NoteEditor;
