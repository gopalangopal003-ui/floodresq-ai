import React from "react";
import { CloudOff } from "lucide-react";

// Wraps risky child components (like the Leaflet map) so that if something
// goes wrong rendering them, the rest of the page keeps working instead of
// showing a blank white screen.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Component failed to render:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-navy-900/5 p-10 text-navy-500">
            <CloudOff size={28} />
            <p className="text-sm">This section couldn't load. Please refresh the page.</p>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
