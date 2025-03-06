import { Analysis } from "@shared/schema";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pill, Beaker, AlertTriangle, Lightbulb } from "lucide-react";
import { format } from "date-fns";

interface AnalysisCardProps {
  analysis: Analysis;
}

export default function AnalysisCard({ analysis }: AnalysisCardProps) {
  const result = analysis.analysis as {
    summary: string;
    warnings: string[];
    recommendations: string[];
  };

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <Badge variant={analysis.type === "food" ? "default" : "destructive"}>
            {analysis.type === "food" ? (
              <Beaker className="mr-1 h-3 w-3" />
            ) : (
              <Pill className="mr-1 h-3 w-3" />
            )}
            {analysis.type === "food" ? "Food Label" : "Medicine Label"}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {format(new Date(analysis.createdAt), "MMM d, yyyy")}
          </span>
        </div>
        <CardTitle className="text-lg">{result.summary}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {result.warnings.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1 text-sm font-medium text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Warnings
            </div>
            <ul className="space-y-1 text-sm">
              {result.warnings.map((warning, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="mt-1">•</span>
                  {warning}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.recommendations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1 text-sm font-medium text-primary">
              <Lightbulb className="h-4 w-4" />
              Recommendations
            </div>
            <ul className="space-y-1 text-sm">
              {result.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="mt-1">•</span>
                  {recommendation}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="aspect-video mt-4">
          <img
            src={analysis.imageUrl}
            alt="Analyzed Label"
            className="rounded-lg object-cover w-full h-full"
          />
        </div>
      </CardContent>
    </Card>
  );
}
