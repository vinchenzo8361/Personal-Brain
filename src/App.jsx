/**
 * Personal Knowledge Brain — Application Entry (Part 0 Foundation)
 *
 * This placeholder confirms React, Vite, and the dark base theme work.
 * The interactive brain canvas and workspace arrive in Part A.
 */
export default function App() {
  return (
    <main className="foundation-shell">
      <section className="foundation-card" aria-labelledby="app-title">
        <div className="foundation-badge">
          <span className="foundation-dot" aria-hidden="true" />
          Part 0 · Foundation Ready
        </div>

        <h1 id="app-title" className="foundation-title">
          Personal Knowledge Brain
        </h1>

        <p className="foundation-subtitle">
          Knowledge should not simply accumulate. It should connect, grow, and
          evolve.
        </p>

        <p className="foundation-status">
          <strong>Environment check passed:</strong> React, Vite, the offline
          dark theme tokens, and the modular folder structure are set up and
          running locally.
        </p>

        <p className="foundation-meta">
          Next phase: Part A — Visual Foundation &amp; Main Brain
        </p>
      </section>
    </main>
  );
}
