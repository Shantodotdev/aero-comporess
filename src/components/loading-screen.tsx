/**
 * Renders a full-screen loading state before the application mounts on the client.
 */
export default function LoadingScreen() {
  return (
    <div className="min-h-screen text-zinc-100 flex flex-col items-center justify-center p-8">
      {/* Center container for logo and loading title */}
      <div className="flex flex-col items-center gap-3">
        <img
          src="/logo.png"
          alt="Aero Compress Logo"
          className="w-10 h-10 object-contain animate-pulse"
        />
        <h1 className="text-base font-medium text-zinc-400">
          loading Aero Compress...
        </h1>
      </div>
    </div>
  );
}
