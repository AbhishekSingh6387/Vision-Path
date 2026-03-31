import { Link } from "react-router-dom";
import { FiUsers, FiStar, FiClock } from "react-icons/fi";
import { formatPrice, getLevelColor, truncateText } from "../utils/helpers.js";

const CourseCard = ({ course }) => {
  const { _id, title, description, thumbnail, instructor, price, level, category, enrolledStudents = [], rating, lectures = [] } = course;

  return (
    <Link to={`/courses/${_id}`} className="glass-card card-hover block overflow-hidden group">
      {/* Thumbnail */}
      <div className="relative overflow-hidden h-48">
        {thumbnail?.url ? (
          <img src={thumbnail.url} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full gradient-bg flex items-center justify-center">
            <span className="text-5xl">📚</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`badge badge-sm font-medium ${getLevelColor(level)}`}>{level}</span>
        </div>
        <div className="absolute top-3 right-3">
          <span className="badge badge-sm bg-base-300/90 text-base-content border-0 font-bold">
            {formatPrice(price)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-1">
          <span className="text-xs text-primary font-medium uppercase tracking-wide">{category}</span>
        </div>
        <h3 className="font-bold text-base-content text-base mb-1 leading-snug group-hover:text-primary transition-colors">
          {truncateText(title, 55)}
        </h3>
        <p className="text-base-content/50 text-sm mb-4 leading-relaxed">{truncateText(description, 80)}</p>

        {/* Instructor */}
        <div className="flex items-center gap-2 mb-4">
          <div className="avatar">
            <div className="w-6 h-6 rounded-full">
              <img src={instructor?.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${instructor?.name}`} alt={instructor?.name} />
            </div>
          </div>
          <span className="text-base-content/60 text-xs">{instructor?.name}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-base-content/50 border-t border-white/10 pt-3">
          <div className="flex items-center gap-1">
            <FiUsers className="text-primary" />
            <span>{enrolledStudents.length} students</span>
          </div>
          <div className="flex items-center gap-1">
            <FiClock className="text-accent" />
            <span>{lectures.length} lectures</span>
          </div>
          {rating > 0 && (
            <div className="flex items-center gap-1">
              <FiStar className="text-warning fill-warning" />
              <span>{rating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
