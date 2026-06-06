import { signup } from "../login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { MapPin } from "lucide-react";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>
}) {
  const params = await searchParams;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4">
      <Link href="/" className="flex items-center gap-2 mb-8 hover:opacity-80 transition-opacity">
        <MapPin className="text-emerald-400 h-8 w-8" />
        <span className="text-2xl font-bold tracking-tight text-white">AreaScouter</span>
      </Link>
      
      <Card className="w-full max-w-md bg-slate-900 border-slate-800 text-slate-50">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
          <CardDescription className="text-center text-slate-400">
            Enter your email below to create your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium leading-none text-slate-300">Email</label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="name@example.com" 
                required 
                className="bg-slate-950 border-slate-800 focus-visible:ring-emerald-500"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium leading-none text-slate-300">Password</label>
              </div>
              <Input 
                id="password" 
                name="password" 
                type="password" 
                required 
                className="bg-slate-950 border-slate-800 focus-visible:ring-emerald-500"
              />
            </div>
            {params?.message && (
              <p className="text-sm text-red-400 text-center">{params.message}</p>
            )}
            <Button type="submit" formAction={signup} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white">
              Sign Up
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4 text-center text-sm text-slate-400">
          <div>
            Already have an account?{" "}
            <Link href="/login" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
