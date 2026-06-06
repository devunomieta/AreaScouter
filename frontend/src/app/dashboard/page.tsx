import ScannerClient from "./ScannerClient";

export default function DashboardPage() {
  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-50">Business Scanner</h1>
        <p className="text-slate-400 mt-1">Search for an area to discover local businesses and generate leads.</p>
      </div>
      <ScannerClient />
    </div>
  );
}
