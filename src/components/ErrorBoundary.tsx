import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-shell" style={{ justifyContent: 'center', alignItems: 'center', padding: 24, textAlign: 'center' }}>
          <div className="card" style={{ maxWidth: 340 }}>
            <h2 style={{ marginTop: 0, color: '#163D2D' }}>Noormsq</h2>
            <p className="muted">Something unexpected happened while loading this screen. Your saved progress is safe.</p>
            <button
              className="btn btn-primary btn-block"
              onClick={() => this.setState({ hasError: false })}
            >
              Reload Screen
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
