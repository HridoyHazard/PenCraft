import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unexpected interface error", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-paper-50 px-6 text-center">
          <p className="eyebrow">Unexpected error</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-ink">
            The page hit a snag.
          </h1>
          <p className="mt-3 max-w-md text-ink-500">
            Reload the page to try again. If the problem continues, return to
            the homepage.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
            <a href="/" className="btn-secondary">
              Go home
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
