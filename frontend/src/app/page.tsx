import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Search, MapPin, BarChart3, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans">
      <nav className="flex justify-between items-center p-6 lg:px-12 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <MapPin className="text-emerald-400 h-6 w-6" />
          <span className="text-xl font-bold tracking-tight text-white">AreaScouter</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost" className="text-slate-300 hover:text-white">Sign In</Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-emerald-500 hover:bg-emerald-600 text-white border-none">Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-both">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Discover Local Leads Intelligently
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-500">
            Find and Convert <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Local Businesses
            </span>
          </h1>
          
          <p className="text-lg lg:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Scan your area for businesses, instantly analyze their SEO, website speed, and domains, and generate stunning audit reports to land your next IT contract.
          </p>

          <form className="max-w-xl mx-auto mt-10 relative group" action="/signup">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
            </div>
            <Input 
              type="text" 
              name="location"
              placeholder="Enter a city, neighborhood, or zip code..." 
              className="pl-12 pr-32 py-8 text-lg bg-slate-900/50 border-slate-700 focus-visible:ring-emerald-500 rounded-2xl shadow-2xl backdrop-blur-sm"
              required
            />
            <Button 
              type="submit" 
              className="absolute right-2 top-2 bottom-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl px-6"
            >
              Scan Area
            </Button>
          </form>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-32 w-full">
          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl backdrop-blur-sm hover:border-emerald-500/50 transition-colors">
            <div className="bg-emerald-500/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
              <MapPin className="text-emerald-400 h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Hyper-Local Discovery</h3>
            <p className="text-slate-400">Instantly pull data on businesses around you using rich OpenStreetMap data. Perfect for targeted outreach.</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl backdrop-blur-sm hover:border-cyan-500/50 transition-colors">
            <div className="bg-cyan-500/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
              <BarChart3 className="text-cyan-400 h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Instant Tech Audits</h3>
            <p className="text-slate-400">Generate comprehensive reports on their PageSpeed, SEO, and domain expiry with a single click.</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl backdrop-blur-sm hover:border-purple-500/50 transition-colors">
            <div className="bg-purple-500/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
              <TrendingUp className="text-purple-400 h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Pipeline Management</h3>
            <p className="text-slate-400">Track which businesses you've contacted, sent proposals to, or converted directly in your dashboard.</p>
          </div>
        </div>
      </main>
      
      <footer className="border-t border-slate-800 py-8 text-center text-slate-500">
        <p>© {new Date().getFullYear()} AreaScouter. Build your IT Agency.</p>
      </footer>
    </div>
  );
}
