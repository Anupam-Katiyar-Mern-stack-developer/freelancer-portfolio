import { Component } from "react";
import AdminButton from "./AdminButton.jsx";

export default class AdminErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error) { console.error("Admin page error:", error); }

  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert" className="rounded-2xl border border-red-200 bg-white p-8">
      <h1 className="text-xl font-bold text-slate-900">This page could not be displayed</h1>
      <p className="mt-2 mb-5 text-sm text-slate-500">Reload the page to try again. Unsaved changes may be lost.</p>
      <AdminButton onClick={() => window.location.reload()}>Reload page</AdminButton>
    </div>;
  }
}
