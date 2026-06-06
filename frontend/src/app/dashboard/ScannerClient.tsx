'use client'

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, MapPin, Globe, Phone, FileSearch } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ScannerClient() {
  const [locationInput, setLocationInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ['scan', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return null;
      const res = await fetch(`http://localhost:8000/api/v1/scan?location=${encodeURIComponent(searchQuery)}&radius=5000`);
      if (!res.ok) throw new Error('Failed to fetch data');
      return res.json();
    },
    enabled: !!searchQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (locationInput.trim()) {
      setSearchQuery(locationInput.trim());
    }
  };

  return (
    <div className="space-y-8">
      <Card className="bg-slate-900 border-slate-800 shadow-xl">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
              </div>
              <Input 
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="E.g., Seattle, WA..." 
                className="pl-12 py-6 text-lg bg-slate-950 border-slate-700 focus-visible:ring-emerald-500 rounded-xl"
              />
            </div>
            <Button type="submit" disabled={isLoading} className="py-6 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-lg">
              {isLoading ? "Scanning..." : "Scan"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-2xl min-h-[600px] flex items-center justify-center text-slate-500 p-4">
          <div className="text-center space-y-4">
            <MapPin className="h-12 w-12 mx-auto text-slate-700" />
            <p>Interactive map will appear here.</p>
            {data && <p className="text-emerald-400">Found {data.total_results} businesses near {data.location}</p>}
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl h-[600px] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-800 font-semibold text-slate-200 flex justify-between items-center bg-slate-900">
            <span>Scan Results</span>
            {data && <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full">{data.total_results} Found</span>}
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {!searchQuery && (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm text-center">
                Enter a location to discover businesses.
              </div>
            )}
            
            {isLoading && (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse bg-slate-800/50 h-24 rounded-xl"></div>
                ))}
              </div>
            )}

            {error && (
              <div className="text-red-400 text-sm text-center p-4">
                Error scanning area. Try another location.
              </div>
            )}

            {data?.businesses?.map((business: any, idx: number) => (
              <Card key={idx} className="bg-slate-950 border-slate-800 hover:border-emerald-500/50 transition-colors group">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-lg font-bold text-slate-100 line-clamp-1">{business.name}</CardTitle>
                  <p className="text-xs text-emerald-400 capitalize">{business.type.replace('_', ' ')}</p>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-2 text-sm text-slate-400">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">
                      {business.address?.street} {business.address?.housenumber}, {business.address?.city}
                    </span>
                  </div>
                  {business.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 shrink-0" />
                      <a href={business.website.startsWith('http') ? business.website : `https://${business.website}`} target="_blank" rel="noreferrer" className="hover:text-emerald-400 truncate">
                        {business.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                  {business.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0" />
                      <span>{business.phone}</span>
                    </div>
                  )}
                  <div className="pt-2">
                    <Button size="sm" variant="outline" className="w-full bg-slate-900 border-slate-700 hover:bg-slate-800 hover:text-emerald-400 group-hover:border-emerald-500/50">
                      <FileSearch className="h-4 w-4 mr-2" />
                      Generate Audit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
