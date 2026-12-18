import React from "react";

// Catches render errors in a page so one broken page shows a message
// instead of blanking the whole app.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info.componentStack);
  }

  componentDidUpdate(prevProps) {
    // Clear the error when the user navigates to another page
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: "40px" }}>
          <h4>Something went wrong on this page.</h4>
          <p style={{ color: "#666" }}>{String(this.state.error.message || this.state.error)}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
