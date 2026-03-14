import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Analysis } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import CameraCapture from "@/components/camera-capture";
import AnalysisCard from "@/components/analysis-card";
import BottomNav from "@/components/bottom-nav";
import { Camera, Sparkles, History, Scan } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [showCamera, setShowCamera] = useState(false);

  const { data: analyses = [], isLoading } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  if (!user?.age || !user?.weight) {
    return (
      <div className="page-bg safe-bottom flex items-center justify-center p-6">
        <div className="text-center space-y-6 animate-slide-up">
          <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto shadow-xl shadow-primary/20">
            <Scan className="h-10 w-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome to LabelWise</h2>
            <p className="text-muted-foreground max-w-xs mx-auto">
              Complete your health profile to get personalized label analysis
            </p>
          </div>
          <button
            onClick={() => setLocation("/profile")}
            className="inline-flex items-center gap-2 h-12 px-8 rounded-xl text-sm font-semibold text-white gradient-primary shadow-lg shadow-primary/20 btn-press hover:opacity-90 transition-opacity"
          >
            <Sparkles className="h-4 w-4" />
            Set Up Profile
          </button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="page-bg safe-bottom">
      <header className="sticky top-0 z-40 glass border-b border-white/20">
        <div className="px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Scan className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">LabelWise</span>
          </div>
        </div>
      </header>

      <main className="px-5 pt-6 pb-4">
        {showCamera ? (
          <CameraCapture onClose={() => setShowCamera(false)} />
        ) : (
          <div className="space-y-8 animate-fade-in">
            <div className="animate-slide-up">
              <p className="text-muted-foreground text-sm">Welcome back,</p>
              <h1 className="text-2xl font-bold tracking-tight">{user?.username}</h1>
            </div>

            <div className="animate-slide-up animate-stagger-2">
              <button
                onClick={() => setShowCamera(true)}
                className="w-full group relative overflow-hidden rounded-2xl gradient-primary p-6 text-white shadow-xl shadow-primary/20 btn-press"
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10 group-hover:scale-125 transition-transform duration-500" />
                <div className="absolute -right-2 -bottom-6 w-32 h-32 rounded-full bg-white/5" />

                <div className="relative flex items-center gap-4">
                  <div className="relative">
                    <div className="h-14 w-14 rounded-xl bg-white/20 flex items-center justify-center">
                      <Camera className="h-7 w-7" />
                    </div>
                    <div className="absolute inset-0 rounded-xl bg-white/20 animate-pulse-ring" />
                  </div>
                  <div className="text-left">
                    <h2 className="text-lg font-bold">Scan a Label</h2>
                    <p className="text-sm text-white/80">Take a photo or upload an image</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="animate-slide-up animate-stagger-4">
              <div className="flex items-center gap-2 mb-4">
                <History className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Recent Analyses</h2>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 rounded-xl bg-muted/30 animate-shimmer" />
                  ))}
                </div>
              ) : analyses.length === 0 ? (
                <div className="text-center py-12 rounded-2xl border-2 border-dashed border-muted/40">
                  <Scan className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No analyses yet</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Scan your first label to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {analyses.map((analysis, i) => (
                    <div key={analysis.id} className={`animate-slide-up animate-stagger-${Math.min(i + 1, 6)}`}>
                      <AnalysisCard analysis={analysis} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {!showCamera && <BottomNav />}
    </div>
  );
}
