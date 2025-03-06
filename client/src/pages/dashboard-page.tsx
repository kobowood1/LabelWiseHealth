import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Analysis } from "@shared/schema";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Activity, Heart, Utensils, Pill, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function DashboardPage() {
  const { user, logoutMutation } = useAuth();
  const { data: analyses = [] } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  const foodAnalyses = analyses.filter((a) => a.type === "food");
  const medicineAnalyses = analyses.filter((a) => a.type === "medicine");

  // Calculate health metrics
  const recentAnalyses = analyses.slice(0, 5);
  const healthData = [
    {
      name: "Food Labels",
      count: foodAnalyses.length,
      icon: <Utensils className="h-5 w-5" />,
      description: "Food labels analyzed",
    },
    {
      name: "Medicine Labels",
      count: medicineAnalyses.length,
      icon: <Pill className="h-5 w-5" />,
      description: "Medicine labels analyzed",
    },
    {
      name: "Health Profile",
      count: user?.medicalConditions?.length || 0,
      icon: <Heart className="h-5 w-5" />,
      description: "Tracked conditions",
    },
    {
      name: "Active Medications",
      count: user?.medications?.length || 0,
      icon: <Activity className="h-5 w-5" />,
      description: "Current medications",
    },
  ];

  // Prepare chart data
  const chartData = analyses.map((analysis) => ({
    date: format(new Date(analysis.createdAt), "MMM d"),
    warnings: (analysis.analysis as any)?.warnings?.length || 0,
    recommendations: (analysis.analysis as any)?.recommendations?.length || 0,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Health Risk Assessment</h1>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              asChild
            >
              <Link href="/">
                <Utensils className="h-5 w-5" />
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

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {healthData.map((metric) => (
            <Card key={metric.name}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    {metric.icon}
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{metric.count}</p>
                    <p className="text-sm text-muted-foreground">
                      {metric.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Analysis Trends</CardTitle>
              <CardDescription>
                Number of warnings and recommendations over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="warnings"
                      fill="hsl(var(--destructive))"
                      name="Warnings"
                    />
                    <Bar
                      dataKey="recommendations"
                      fill="hsl(var(--primary))"
                      name="Recommendations"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Health Profile Summary</CardTitle>
              <CardDescription>Your current health information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium">Age</p>
                <p className="text-2xl">{user?.age} years</p>
              </div>
              <div>
                <p className="text-sm font-medium">Weight</p>
                <p className="text-2xl">{user?.weight} kg</p>
              </div>
              {user?.allergies && user.allergies.length > 0 && (
                <div>
                  <p className="text-sm font-medium">Allergies</p>
                  <ul className="list-disc list-inside">
                    {user.allergies.map((allergy, index) => (
                      <li key={index} className="text-sm">
                        {allergy}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {user?.medicalConditions && user.medicalConditions.length > 0 && (
                <div>
                  <p className="text-sm font-medium">Medical Conditions</p>
                  <ul className="list-disc list-inside">
                    {user.medicalConditions.map((condition, index) => (
                      <li key={index} className="text-sm">
                        {condition}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest label analyses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAnalyses.map((analysis) => (
                  <div
                    key={analysis.id}
                    className="flex items-start gap-2 text-sm"
                  >
                    {analysis.type === "food" ? (
                      <Utensils className="h-4 w-4 mt-1" />
                    ) : (
                      <Pill className="h-4 w-4 mt-1" />
                    )}
                    <div>
                      <p className="font-medium">
                        {(analysis.analysis as any).summary}
                      </p>
                      <p className="text-muted-foreground">
                        {format(new Date(analysis.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}