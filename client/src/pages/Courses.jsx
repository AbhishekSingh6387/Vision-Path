import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCourses } from "../redux/slices/courseSlice.js";
import CourseCard from "../components/CourseCard.jsx";
import Loader from "../components/Loader.jsx";
import { FiSearch, FiFilter, FiX } from "react-icons/fi";

const CATEGORIES = ["All", "Web Development", "Mobile Development", "Data Science", "Machine Learning", "DevOps", "Design", "Mathematics", "Physics", "Chemistry", "Biology", "English", "Business", "Finance"];
const LEVELS = ["All", "beginner", "intermediate", "advanced"];

const Courses = () => {
  const dispatch = useDispatch();
  const { courses, loading, total, totalPages } = useSelector((s) => s.courses);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const params = { page, limit: 12 };
    if (search) params.search = search;
    if (category !== "All") params.category = category;
    if (level !== "All") params.level = level;
    dispatch(fetchCourses(params));
  }, [dispatch, search, category, level, page]);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const clearFilters = () => { setSearch(""); setCategory("All"); setLevel("All"); setPage(1); };
  const hasFilters = search || category !== "All" || level !== "All";

  return (
    <div className="min-h-screen bg-base-300">
      {/* Header */}
      <div className="hero-gradient py-12 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl font-black gradient-text mb-2">Explore Courses</h1>
          <p className="text-base-content/50 mb-8">Discover {total}+ courses across all subjects</p>

          {/* Search */}
          <div className="max-w-lg mx-auto relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 text-lg" />
            <input
              id="course-search"
              type="text"
              placeholder="Search for courses, topics, instructors..."
              value={search}
              onChange={handleSearch}
              className="input-styled pl-11 h-12 rounded-xl w-full text-sm"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-primary">
                <FiX />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Category filter */}
          <div className="flex-1">
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map((c) => (
                <button key={c} id={`cat-${c}`} onClick={() => { setCategory(c); setPage(1); }}
                  className={`btn btn-sm rounded-xl border transition-all ${category === c ? "btn-primary border-primary" : "btn-ghost border-white/10 hover:border-primary/50"}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Level + clear */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <div className="flex items-center gap-2">
            <FiFilter className="text-base-content/40 text-sm" />
            <span className="text-sm text-base-content/60">Level:</span>
            {LEVELS.map((l) => (
              <button key={l} onClick={() => { setLevel(l); setPage(1); }}
                className={`btn btn-xs rounded-lg capitalize border ${level === l ? "btn-secondary border-secondary" : "btn-ghost border-white/10"}`}>
                {l}
              </button>
            ))}
          </div>
          {hasFilters && (
            <button onClick={clearFilters} className="btn btn-ghost btn-xs gap-1 text-error border border-error/30">
              <FiX /> Clear Filters
            </button>
          )}
          <span className="ml-auto text-sm text-base-content/40">{total} course{total !== 1 ? "s" : ""} found</span>
        </div>

        {/* Grid */}
        {loading ? (
          <Loader />
        ) : courses.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {courses.map((course) => <CourseCard key={course._id} course={course} />)}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost btn-sm">Prev</button>
                {[...Array(totalPages)].map((_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)}
                    className={`btn btn-sm ${page === i + 1 ? "btn-primary" : "btn-ghost"}`}>{i + 1}</button>
                ))}
                <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="btn btn-ghost btn-sm">Next</button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 glass-card">
            <span className="text-6xl mb-4 block">🔍</span>
            <h3 className="text-xl font-bold text-base-content mb-2">No courses found</h3>
            <p className="text-base-content/50 text-sm">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn btn-primary btn-sm mt-4">Clear Filters</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;
