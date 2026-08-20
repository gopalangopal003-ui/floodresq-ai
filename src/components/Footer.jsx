import { Waves } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-navy-900/5 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-navy-500 md:flex-row lg:px-8">
        <div className="flex items-center gap-2">
          <Waves size={16} className="text-water-600" />
          <span className="font-display font-semibold text-navy-800">FloodResQ AI</span>
        </div>
        <p>Built for hackathon demo purposes. Not a substitute for official emergency services.</p>
        <p>&copy; {new Date().getFullYear()} FloodResQ AI</p>
      </div>
    </footer>
  );
}
