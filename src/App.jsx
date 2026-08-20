import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import ReportEmergency from "./pages/ReportEmergency.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";

export default function App() {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-mist">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/report" element={<ReportEmergency />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </ToastProvider>
  );
}

function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-3 px-5 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-navy-900">Page not found</h1>
      <p className="text-navy-500">The page you're looking for doesn't exist.</p>
    </div>
  );
}
