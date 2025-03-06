import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Analysis } from "@shared/schema";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import CameraCapture from "@/components/camera-capture";
import AnalysisCard from "@/components/analysis-card";
import { UserCircle2, History, Camera, BarChart2, LogOut } from "lucide-react";

export default function HomePage() {
  const { user, logoutMutation } = useAuth();
  const [showCamera, setShowCamera] = useState(false);

  const { data: analyses = [], isLoading } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  if (!user?.age || !user?.weight) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Complete Your Profile</h2>
          <p className="text-muted-foreground">
            Please complete your health profile to get personalized analysis.
          </p>
          <Button asChild>
            <Link href="/profile">Setup Profile</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <header className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold">LabelWise</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <BarChart2 className="h-5 w-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href="/profile">
                <UserCircle2 className="h-5 w-5" />
              </Link>
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {showCamera ? (
          <CameraCapture onClose={() => setShowCamera(false)} />
        ) : (
          <div className="grid gap-4">
            <Button
              size="lg"
              className="w-full"
              onClick={() => setShowCamera(true)}
            >
              <Camera className="mr-2 h-5 w-5" />
              Analyze New Label 
            </Button>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Recent Analyses</h2>
              </div>

              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading analyses...
                </div>
              ) : analyses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No analyses yet. Start by analyzing a label!
                </div>
              ) : (
                <div className="grid gap-4">
                  {analyses.map((analysis) => (
                    <AnalysisCard key={analysis.id} analysis={analysis} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}