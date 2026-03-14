import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Scan, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  const loginForm = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: { username: "", password: "" },
  });

  const registerForm = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/50">
        <div className="w-full max-w-sm animate-slide-up">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Scan className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">LabelWise</h1>
          </div>
          <p className="text-sm text-muted-foreground mb-8">
            AI-powered label analysis, personalized for you
          </p>

          <div className="relative mb-8">
            <div className="flex bg-muted/50 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setActiveTab("login")}
                className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 relative z-10 ${
                  activeTab === "login" ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("register")}
                className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 relative z-10 ${
                  activeTab === "register" ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                Create Account
              </button>
              <div
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm transition-all duration-300 ease-out"
                style={{ left: activeTab === "login" ? "4px" : "calc(50% + 0px)" }}
              />
            </div>
          </div>

          <div className="relative overflow-hidden">
            <div
              className="flex transition-transform duration-300 ease-out"
              style={{ transform: activeTab === "login" ? "translateX(0)" : "translateX(-100%)" }}
            >
              <div className="w-full flex-shrink-0 px-0.5">
                <Form {...loginForm}>
                  <form
                    onSubmit={loginForm.handleSubmit((data) => loginMutation.mutate(data))}
                    className="space-y-5"
                  >
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter your username"
                              className="h-12 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Enter your password"
                              className="h-12 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full h-12 rounded-xl text-sm font-semibold gradient-primary hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 btn-press"
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Signing in...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          Sign In <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>
              </div>

              <div className="w-full flex-shrink-0 px-0.5">
                <Form {...registerForm}>
                  <form
                    onSubmit={registerForm.handleSubmit((data) => registerMutation.mutate(data))}
                    className="space-y-5"
                  >
                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Choose a username"
                              className="h-12 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Choose a password"
                              className="h-12 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full h-12 rounded-xl text-sm font-semibold gradient-primary hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 btn-press"
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Creating account...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          Create Account <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex flex-col justify-center p-12 gradient-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-64 h-64 rounded-full border-2 border-white animate-pulse" />
          <div className="absolute bottom-32 left-16 w-40 h-40 rounded-full border-2 border-white animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 right-1/3 w-24 h-24 rounded-full border-2 border-white animate-pulse" style={{ animationDelay: "0.5s" }} />
        </div>

        <div className="relative z-10 max-w-md animate-fade-in">
          <h2 className="text-4xl font-bold text-white leading-tight mb-6">
            Understand every label, protect your health
          </h2>
          <p className="text-lg text-white/80 mb-10">
            Snap a photo of any food or medicine label and get AI-powered insights tailored to your unique health profile.
          </p>

          <div className="space-y-4">
            {[
              { icon: Scan, text: "Instant AI analysis of any label" },
              { icon: ShieldCheck, text: "Personalized health warnings" },
              { icon: Sparkles, text: "Smart recommendations just for you" },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90 animate-slide-up" style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
