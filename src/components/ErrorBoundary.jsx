import { Component } from 'react';

/**
 * Simple error boundary preventing unexpected UI errors from showing a blank page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="db-state-screen" role="alert">
          <section className="db-state-card">
            <span className="workspace-phase-badge">Unexpected Error</span>
            <h1 className="db-state-title">Something went wrong</h1>
            <p className="db-state-text">{this.state.errorMessage}</p>
            <button
              type="button"
              className="primary-btn"
              onClick={() => window.location.reload()}
            >
              Reload Application
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
