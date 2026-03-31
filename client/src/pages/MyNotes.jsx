import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyNotes } from "../redux/slices/noteSlice.js";
import NoteEditor from "../components/NoteEditor.jsx";
import Loader from "../components/Loader.jsx";
import { FiPlus, FiEdit3, FiSearch } from "react-icons/fi";
import { formatDate } from "../utils/helpers.js";

const MyNotes = () => {
  const dispatch = useDispatch();
  const { notes, loading } = useSelector((s) => s.notes);
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => { dispatch(fetchMyNotes()); }, [dispatch]);

  const filtered = notes.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (note) => { setEditingNote(note); setShowEditor(true); };
  const closeEditor = () => { setShowEditor(false); setEditingNote(null); };

  return (
    <div className="min-h-screen bg-base-300 px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black gradient-text">My Notes 📝</h1>
            <p className="text-base-content/50 text-sm mt-1">{notes.length} note{notes.length !== 1 ? "s" : ""} saved</p>
          </div>
          <button id="new-note-btn" onClick={() => { setEditingNote(null); setShowEditor(true); }}
            className="btn btn-primary-gradient rounded-xl gap-2">
            <FiPlus /> New Note
          </button>
        </div>

        {/* New/Edit Note Editor */}
        {showEditor && (
          <div className="mb-6 animate-slide-up">
            <NoteEditor note={editingNote} onClose={closeEditor} />
          </div>
        )}

        {/* Search */}
        <div className="relative mb-6">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input type="text" placeholder="Search notes..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-styled pl-9 text-sm" />
        </div>

        {/* Notes Grid */}
        {loading ? (
          <Loader />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((note) => (
              <div key={note._id} className="glass-card p-5 card-hover cursor-pointer group" onClick={() => openEdit(note)}
                style={{ borderTopColor: note.color, borderTopWidth: "3px" }}>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-base-content text-sm group-hover:text-primary transition-colors line-clamp-1">{note.title}</h3>
                  <FiEdit3 className="text-base-content/30 group-hover:text-primary transition-colors shrink-0 ml-2 text-xs" />
                </div>
                <p className="text-base-content/60 text-xs leading-relaxed line-clamp-4 mb-3">{note.content}</p>
                {note.tags?.length > 0 && (
                  <div className="flex gap-1 flex-wrap mb-3">
                    {note.tags.map((t) => <span key={t} className="badge badge-ghost badge-xs">#{t}</span>)}
                  </div>
                )}
                <p className="text-base-content/30 text-xs">{formatDate(note.updatedAt || note.createdAt)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-16 text-center">
            <span className="text-6xl mb-4 block">📓</span>
            <h3 className="text-xl font-bold text-base-content mb-2">
              {search ? "No matching notes" : "No notes yet"}
            </h3>
            <p className="text-base-content/50 text-sm mb-5">
              {search ? "Try a different search term" : "Create your first note to get started!"}
            </p>
            {!search && (
              <button onClick={() => setShowEditor(true)} className="btn btn-primary btn-sm gap-2"><FiPlus /> Create Note</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyNotes;
