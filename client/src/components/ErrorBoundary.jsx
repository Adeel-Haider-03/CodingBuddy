import { Component } from "react";

/**
 * React Error Boundary — catches render-time errors in child components
 * and displays a fallback UI instead of crashing the entire app.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: "1.5rem",
          padding: "2rem",
          textAlign: "center",
          background: "var(--bg-primary)",
          color: "var(--text-primary)",
        }}>
          <div style={{ fontSize: "4rem" }}>💥</div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 700 }}>
            Something went wrong
          </h1>
          <p style={{ color: "var(--text-secondary)", maxWidth: 500, lineHeight: 1.6 }}>
            An unexpected error occurred. This has been logged automatically.
            Try refreshing the page or click below to recover.
          </p>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre style={{
              background: "rgba(255,107,107,0.1)",
              padding: "1rem",
              borderRadius: "8px",
              fontSize: "0.8rem",
              maxWidth: "600px",
              overflow: "auto",
              textAlign: "left",
              color: "var(--red)",
              border: "1px solid rgba(255,107,107,0.2)",
            }}>
              {this.state.error.toString()}
            </pre>
          )}
          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="btn btn-primary" onClick={this.handleReset}>
              Try Again
            </button>
            <button className="btn btn-ghost" onClick={() => window.location.href = "/"}>
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
