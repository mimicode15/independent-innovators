import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unexpected UI error:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="mx-auto max-w-lg px-6 py-20">
        <div className="rounded-2xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_#117a7a]">
          <p className="inline-block -rotate-2 rounded-md border-2 border-ink bg-sun px-3 py-1 font-display text-xs font-bold">
            oops
          </p>
          <h1 className="mt-4 font-display text-2xl font-bold text-teal">
            Something tripped up this page
          </h1>
          <p className="mt-3">
            Your work is safe. Try reloading the page, or head back to the home
            screen.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 font-display text-sm font-bold">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full border-2 border-ink bg-coral px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
            >
              Reload page
            </button>
            <a
              href="/"
              className="rounded-full border-2 border-ink bg-mint px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
            >
              Go home
            </a>
          </div>
        </div>
      </main>
    );
  }
}
