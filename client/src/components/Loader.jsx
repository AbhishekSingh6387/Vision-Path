const Loader = ({ fullScreen = false, size = "lg" }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-base-300 flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">📚</span>
            </div>
          </div>
          <p className="text-base-content/60 text-sm font-medium animate-pulse">Loading VisionPath...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center py-12">
      <span className={`loading loading-spinner loading-${size} text-primary`} />
    </div>
  );
};

export default Loader;
