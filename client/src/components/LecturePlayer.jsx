import { useState, useRef } from "react";
import { FiPlay, FiPause, FiMaximize, FiVolume2, FiVolumeX } from "react-icons/fi";

const LecturePlayer = ({ videoUrl, title }) => {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    if (videoRef.current) {
      playing ? videoRef.current.pause() : videoRef.current.play();
      setPlaying(!playing);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const p = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) videoRef.current.currentTime = pct * videoRef.current.duration;
  };

  const toggleFullscreen = () => {
    if (videoRef.current) videoRef.current.requestFullscreen?.();
  };

  if (!videoUrl) {
    return (
      <div className="aspect-video bg-base-300 rounded-2xl flex items-center justify-center border border-white/10">
        <div className="text-center">
          <span className="text-5xl mb-3 block">🔒</span>
          <p className="text-base-content/50 text-sm">Enroll to unlock this lecture</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-black group">
      <div className="relative">
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full aspect-video object-contain"
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setPlaying(false)}
          muted={muted}
          onClick={togglePlay}
        />

        {/* Overlay controls */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* Progress bar */}
          <div className="absolute bottom-14 left-4 right-4">
            <div className="h-1.5 bg-white/20 rounded-full cursor-pointer" onClick={handleSeek}>
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Controls */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-0 text-white">
                {playing ? <FiPause /> : <FiPlay />}
              </button>
              <button onClick={() => setMuted(!muted)} className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-0 text-white">
                {muted ? <FiVolumeX /> : <FiVolume2 />}
              </button>
              <span className="text-white/80 text-xs font-medium truncate max-w-[180px]">{title}</span>
            </div>
            <button onClick={toggleFullscreen} className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-0 text-white">
              <FiMaximize />
            </button>
          </div>
        </div>

        {/* Play button center */}
        {!playing && (
          <button onClick={togglePlay} className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-xl shadow-primary/40 hover:scale-110 transition-transform">
              <FiPlay className="text-white text-2xl ml-1" />
            </div>
          </button>
        )}
      </div>
    </div>
  );
};

export default LecturePlayer;
