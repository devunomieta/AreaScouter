import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-50">Business Scanner</h1>
          <p className="text-slate-400 mt-1">Search for an area to discover local businesses and generate leads.</p>
        </div>
      </div>

      <Card className="bg-slate-900 border-slate-800 shadow-xl">
        <CardContent className="p-6">
          <form className="flex gap-4">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <Input 
                placeholder="E.g., Restaurants in Downtown Seattle..." 
                className="pl-12 py-6 text-lg bg-slate-950 border-slate-700 focus-visible:ring-emerald-500 rounded-xl"
              />
            </div>
            <Button className="py-6 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-lg">
              Scan
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-2xl min-h-[500px] flex items-center justify-center text-slate-500">
          Map View Placeholder (Leaflet Map will be rendered here)
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl min-h-[500px] flex flex-col">
          <div className="p-4 border-b border-slate-800 font-semibold text-slate-200">
            Scan Results
          </div>
          <div className="flex-1 p-4 flex items-center justify-center text-slate-500 text-sm text-center">
            Run a scan to see businesses here.<br/>
            You can then view their Audit Report.
          </div>
        </div>
      </div>
    </div>
  );
}
