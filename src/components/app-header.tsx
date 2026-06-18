/**
 * Renders the top navigation header for Aero Compress. Shows the branding logo and name.
 */
export default function AppHeader() {
  return (
    <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex items-center justify-between border-b border-zinc-900">
      {/* Brand logo & title container */}
      <div className="flex items-center gap-3.5">
        <img
          src="/logo.png"
          alt="Aero Compress Logo"
          className="w-10 h-10 object-contain"
        />
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
          Aero Compress
        </h1>
      </div>
    </header>
  );
}
