"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, ShieldCheck } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function AdminLogin() {
  const { toast } = useToast()
  const [email, setEmail] = useState("luxuraain@gmail.com")
  const [password, setPassword] = useState("luxuraa123")
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })
      if (!res || res.error) {
        toast({
          title: "Login failed",
          description: "Invalid email or password.",
          variant: "destructive",
        })
        return
      }
      toast({
        title: "Welcome back",
        description: "Signed in to Luxuraa admin.",
      })
      // Reload to refresh session client-side state
      window.location.reload()
    } catch (err) {
      toast({
        title: "Error",
        description: String(err),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md border-[#2A2A2E] bg-[#111113]">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#C9A961]/15 text-[#C9A961]">
            <ShieldCheck className="size-6" />
          </div>
          <CardTitle className="font-serif text-2xl text-[#F5F1E8]">
            Admin Sign In
          </CardTitle>
          <CardDescription className="text-[#8A8580]">
            Access the Luxuraa dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="luxuraain@gmail.com"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs uppercase tracking-wider text-[#F5F1E8]">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="luxuraa123"
                className="border-[#2A2A2E] bg-[#0A0A0B] text-[#F5F1E8] placeholder:text-[#8A8580] focus-visible:border-[#C9A961] focus-visible:ring-[#C9A961]/30"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-md bg-[#C9A961] text-sm font-semibold uppercase tracking-wider text-[#0A0A0B] hover:bg-[#D4B978] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
            <p className="text-center text-xs text-[#8A8580]">
              Super admin: luxuraain@gmail.com / luxuraa123
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
