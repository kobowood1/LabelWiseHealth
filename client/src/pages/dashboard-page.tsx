import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Analysis } from "@shared/schema";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import { Activity, Heart, Utensils, Pill, Scan, TrendingUp } from "lucide-react";
import BottomNav from "@/components/bottom-nav";

interface AnalysisResult {
  summary: string;
  warnings: string[];
  recommendations: string[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: analyses = [] } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  const foodAnalyses = analyses.filter((a) => a.type === "food");
  const medicineAnalyses = analyses.filter((a) => a.type === "medicine");

  const metrics = [
    {
      label: "Food Scans",
      value: foodAnalyses.length,
      icon: Utensils,
      gradient: "gradient-teal",
    },
    {
      label: "Medicine Scans",
      value: medicineAnalyses.length,
      icon: Pill,
      gradient: "gradient-purple",
    },
    {
      label: "Conditions",
      value: user?.medicalConditions?.length || 0,
      icon: Heart,
      gradient: "gradient-rose",
    },
    {
      label: "Medications",
      value: user?.medications?.length || 0,
      icon: Activity,
      gradient: "gradient-amber",
    },
  ];

  const chartData = analyses.map((analysis) => {
    const result = analysis.analysis as AnalysisResult;
    return {
      date: format(new Date(analysis.createdAt), "MMM d"),
      warnings: result?.warnings?.length || 0,
      recommendations: result?.recommendations?.length || 0,
    };
  });

  const recentAnalyses = analyses.slice(0, 5);

  return (
    <div className="page-bg safe-bottom">
      <header className="sticky top-0 z-40 glass border-b border-white/20">
        <div className="px-5 h-14 flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
            <Scan className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">Health Insights</span>
        </div>
      </header>

      <main className="px-5 pt-6 pb-4 space-y-6 animate-fade-in">
        <div className="grid grid-cols-2 gap-3">
          {metrics.map(({ label, value, icon: Icon, gradient }, i) => (
            <div
              key={label}
              className={`rounded-2xl p-4 text-white ${gradient} shadow-lg animate-slide-up animate-stagger-${i + 1}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-white/80 font-medium mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {chartData.length > 0 && (
          <div className="bg-white/60 rounded-2xl p-5 border border-white/40 shadow-sm animate-slide-up animate-stagger-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-semibold text-sm">Analysis Trends</h2>
                <p className="text-xs text-muted-foreground">Warnings & recommendations</p>
              </div>
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 90%)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="warnings" fill="hsl(350, 70%, 55%)" radius={[4, 4, 0, 0]} name="Warnings" />
                  <Bar dataKey="recommendations" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} name="Tips" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white/60 rounded-2xl p-5 border border-white/40 shadow-sm animate-slide-up animate-stagger-6">
            <h3 className="font-semibold text-sm mb-4">Health Profile</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-muted/20">
                <span className="text-sm text-muted-foreground">Age</span>
                <span className="text-sm font-semibold">{user?.age} years</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-muted/20">
                <span className="text-sm text-muted-foreground">Weight</span>
                <span className="text-sm font-semibold">{user?.weight} kg</span>
              </div>
              {user?.allergies && user.allergies.length > 0 && (
                <div className="py-2">
                  <p className="text-sm text-muted-foreground mb-2">Allergies</p>
                  <div className="flex flex-wrap gap-1.5">
                    {user.allergies.map((a, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">{a}</span>
                    ))}
                  </div>
                </div>
              )}
              {user?.medicalConditions && user.medicalConditions.length > 0 && (
                <div className="py-2">
                  <p className="text-sm text-muted-foreground mb-2">Conditions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {user.medicalConditions.map((c, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white/60 rounded-2xl p-5 border border-white/40 shadow-sm animate-slide-up animate-stagger-6">
            <h3 className="font-semibold text-sm mb-4">Recent Activity</h3>
            {recentAnalyses.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No activity yet</p>
            ) : (
              <div className="space-y-3">
                {recentAnalyses.map((analysis) => (
                  <div key={analysis.id} className="flex items-start gap-3 py-2">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      analysis.type === "food" ? "bg-teal-50 text-teal-600" : "bg-purple-50 text-purple-600"
                    }`}>
                      {analysis.type === "food" ? <Utensils className="h-3.5 w-3.5" /> : <Pill className="h-3.5 w-3.5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug line-clamp-2">
                        {(analysis.analysis as AnalysisResult).summary}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(new Date(analysis.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
