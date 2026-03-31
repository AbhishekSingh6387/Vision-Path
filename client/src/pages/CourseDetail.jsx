import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCourseById } from "../redux/slices/courseSlice.js";
import axiosInstance from "../utils/axiosInstance.js";
import Loader from "../components/Loader.jsx";
import toast from "react-hot-toast";
import { FiUsers, FiClock, FiGlobe, FiStar, FiChevronDown, FiChevronUp, FiPlay, FiLock, FiCheck } from "react-icons/fi";
import { formatPrice, getLevelColor, formatDuration } from "../utils/helpers.js";

const CourseDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentCourse: course, loading } = useSelector((s) => s.courses);
  const { isLoggedIn, user } = useSelector((s) => s.auth);
  const [expandedSection, setExpandedSection] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  const isEnrolled = user && course?.enrolledStudents?.includes(user._id);
  const isOwner = user && course?.instructor?._id === user._id;

  useEffect(() => {
    dispatch(fetchCourseById(id));
  }, [id, dispatch]);

  const handleEnroll = async () => {
    if (!isLoggedIn) { navigate("/login"); return; }
    if (course?.price > 0) { navigate(`/checkout/${id}`); return; }
    setEnrolling(true);
    try {
      await axiosInstance.post(`/courses/${id}/enroll`);
      toast.success("Enrolled successfully! Start learning 🎉");
      navigate(`/learn/${id}`);
    } catch (err) {
      toast.error(err.message);
    } finally { setEnrolling(false); }
  };

  if (loading || !course) return <Loader fullScreen />;

  const totalDuration = course.lectures?.reduce((s, l) => s + (l.duration || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-base-300">
      {/* Hero */}
      <div className="hero-gradient border-b border-white/10 py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm text-primary font-medium">{course.category}</span>
              <span className="text-base-content/30">•</span>
              <span className={`badge badge-sm ${getLevelColor(course.level)}`}>{course.level}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-base-content leading-tight mb-4">{course.title}</h1>
            <p className="text-base-content/60 text-base leading-relaxed mb-6">{course.description}</p>

            {/* Instructor */}
            <div className="flex items-center gap-3 mb-6">
              <div className="avatar">
                <div className="w-12 h-12 rounded-xl">
                  <img src={course.instructor?.avatar?.url} alt={course.instructor?.name} />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-base-content">{course.instructor?.name}</p>
                <p className="text-xs text-base-content/50">Course Instructor</p>
              </div>
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-5 text-sm text-base-content/60">
              <span className="flex items-center gap-1.5"><FiUsers className="text-primary" />{course.enrolledStudents?.length || 0} students</span>
              <span className="flex items-center gap-1.5"><FiClock className="text-accent" />{formatDuration(totalDuration)} total</span>
              <span className="flex items-center gap-1.5"><FiGlobe className="text-success" />{course.language}</span>
              {course.rating > 0 && <span className="flex items-center gap-1.5"><FiStar className="text-warning" />{course.rating.toFixed(1)} ({course.totalRatings} ratings)</span>}
            </div>
          </div>

          {/* Sticky Enroll Card */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 lg:sticky lg:top-20">
              {course.thumbnail?.url && (
                <img src={course.thumbnail.url} alt={course.title} className="w-full rounded-xl mb-4 aspect-video object-cover" />
              )}
              <div className="text-4xl font-black gradient-text mb-1">{formatPrice(course.price)}</div>
              {course.price > 0 && <p className="text-base-content/40 text-xs mb-4">One-time purchase</p>}

              {isEnrolled || isOwner ? (
                <Link to={`/learn/${id}`} className="btn btn-primary-gradient btn-block rounded-xl h-12 font-semibold gap-2">
                  <FiPlay /> Continue Learning
                </Link>
              ) : (
                <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary-gradient btn-block rounded-xl h-12 font-semibold">
                  {enrolling ? <span className="loading loading-spinner loading-sm" /> : course.price > 0 ? `Buy Now — ${formatPrice(course.price)}` : "Enroll Free"}
                </button>
              )}

              {/* What you'll learn */}
              {course.whatYouWillLearn?.length > 0 && (
                <div className="mt-5 space-y-2">
                  <p className="text-sm font-semibold text-base-content">What you'll learn:</p>
                  {course.whatYouWillLearn.map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-base-content/70">
                      <FiCheck className="text-success mt-0.5 shrink-0" /> {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Curriculum */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-2xl font-bold text-base-content">Course Curriculum</h2>
          <div className="space-y-2">
            {course.lectures?.length > 0 ? (
              course.lectures.map((lecture, i) => (
                <div key={lecture._id} className="glass-card overflow-hidden">
                  <button onClick={() => setExpandedSection(expandedSection === i ? null : i)}
                    className="flex items-center justify-between w-full p-4 text-left hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center text-xs font-bold text-primary">{i + 1}</div>
                      <span className="text-sm font-medium text-base-content">{lecture.title}</span>
                      {lecture.isPreview && <span className="badge badge-primary badge-xs">Preview</span>}
                    </div>
                    <div className="flex items-center gap-3 text-base-content/40">
                      <span className="text-xs">{formatDuration(lecture.duration)}</span>
                      {isEnrolled || lecture.isPreview ? <FiPlay className="text-xs" /> : <FiLock className="text-xs" />}
                      {expandedSection === i ? <FiChevronUp /> : <FiChevronDown />}
                    </div>
                  </button>
                  {expandedSection === i && lecture.description && (
                    <div className="px-4 pb-4 text-sm text-base-content/60 border-t border-white/10 pt-3">
                      {lecture.description}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="glass-card p-8 text-center text-base-content/50 text-sm">No lectures added yet.</div>
            )}
          </div>
        </div>

        {/* Requirements */}
        <div className="space-y-6">
          {course.requirements?.length > 0 && (
            <div className="glass-card p-5">
              <h3 className="font-bold text-base-content mb-3">Requirements</h3>
              <ul className="space-y-2">
                {course.requirements.map((r, i) => (
                  <li key={i} className="text-sm text-base-content/70 flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {course.tags?.length > 0 && (
            <div className="glass-card p-5">
              <h3 className="font-bold text-base-content mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {course.tags.map((t) => <span key={t} className="badge badge-ghost badge-sm">#{t}</span>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
