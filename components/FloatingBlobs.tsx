export function FloatingBlobs() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div className="blob blob-indigo left-[8%] top-[10%]" />
      <div className="blob blob-fuchsia right-[10%] top-[22%]" />
      <div className="blob blob-cyan left-[18%] bottom-[8%]" />
      <div className="blob blob-violet right-[18%] bottom-[18%]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.12),transparent_38%),radial-gradient(circle_at_bottom,rgba(56,189,248,0.08),transparent_35%)]" />
    </div>
  );
}
