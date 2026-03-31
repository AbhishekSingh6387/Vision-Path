import { Link } from "react-router-dom";
import { HiAcademicCap } from "react-icons/hi2";
import { FiGithub, FiTwitter, FiMail } from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="bg-base-200 border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center">
                <HiAcademicCap className="text-white text-xl" />
              </div>
              <span className="text-xl font-bold gradient-text">VisionPath</span>
            </Link>
            <p className="text-base-content/50 text-sm leading-relaxed">
              Your judgment-free AI study companion. Learn at your pace, doubt nothing.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="btn btn-ghost btn-sm btn-circle text-base-content/50 hover:text-primary"><FiGithub /></a>
              <a href="#" className="btn btn-ghost btn-sm btn-circle text-base-content/50 hover:text-primary"><FiTwitter /></a>
              <a href="#" className="btn btn-ghost btn-sm btn-circle text-base-content/50 hover:text-primary"><FiMail /></a>
            </div>
          </div>

          {/* Links */}
          {[
            { title: "Platform", links: [{ label: "Courses", to: "/courses" }, { label: "AI Tutor", to: "/ai-chat" }, { label: "Peer Feed", to: "/peer-feed" }, { label: "My Notes", to: "/notes" }] },
            { title: "Account", links: [{ label: "Login", to: "/login" }, { label: "Register", to: "/register" }, { label: "Dashboard", to: "/dashboard" }, { label: "Profile", to: "/profile" }] },
            { title: "Legal", links: [{ label: "Privacy Policy", to: "#" }, { label: "Terms of Service", to: "#" }, { label: "Cookie Policy", to: "#" }] },
          ].map((col) => (
            <div key={col.title}>
              <h3 className="font-semibold text-base-content mb-3 text-sm uppercase tracking-wider">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-base-content/50 hover:text-primary text-sm transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-base-content/40 text-sm">
            © {new Date().getFullYear()} VisionPath. Built with ❤️ for students everywhere.
          </p>
          <p className="text-base-content/40 text-sm flex items-center gap-1">
            Powered by <span className="text-primary font-medium">Groq AI</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
