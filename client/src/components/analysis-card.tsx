import { useState } from "react";
import { Analysis } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Pill, Utensils, AlertTriangle, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";

interface AnalysisCardProps {
  analysis: Analysis;
}

interface AnalysisResult {
  summary: string;
  warnings: string[];
  recommendations: string[];
}

export default function AnalysisCard({ analysis }: AnalysisCardProps) {
  const [expanded, setExpanded] = useState(false);

  let result: AnalysisResult;
  try {
    result = analysis.analysis as AnalysisResult;
    if (!result || typeof result !== "object") throw new Error("Invalid");
  } catch {
    return (
      <div className="rounded-2xl bg-white/60 border border-white/40 p-4">
        <p className="text-sm text-destructive">Could not load analysis</p>
      </div>
    );
  }

  const { summary = "", warnings = [], recommendations = [] } = result;
  const isFood = analysis.type === "food";

  return (
    <div className="rounded-2xl bg-white/70 border border-white/40 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div
        className={`h-1.5 ${isFood ? "gradient-teal" : "gradient-purple"}`}
      />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              isFood ? "bg-teal-50 text-teal-600" : "bg-purple-50 text-purple-600"
            }`}>
              {isFood ? <Utensils className="h-4 w-4" /> : <Pill className="h-4 w-4" />}
            </div>
            <Badge variant="secondary" className={`text-[10px] px-2 py-0.5 font-semibold ${
              isFood ? "bg-teal-50 text-teal-700" : "bg-purple-50 text-purple-700"
            }`}>
              {isFood ? "Food" : "Medicine"}
            </Badge>
          </div>
          <span className="text-[11px] text-muted-foreground flex-shrink-0">
            {format(new Date(analysis.createdAt), "MMM d, yyyy")}
          </span>
        </div>

        <p className="text-sm font-semibold leading-snug mb-2 line-clamp-2">{summary}</p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-1">
          {warnings.length > 0 && (
            <span className="flex items-center gap-1 text-amber-600">
              <AlertTriangle className="h-3 w-3" />
              {warnings.length} warning{warnings.length > 1 ? "s" : ""}
            </span>
          )}
          {recommendations.length > 0 && (
            <span className="flex items-center gap-1 text-primary">
              <Lightbulb className="h-3 w-3" />
              {recommendations.length} tip{recommendations.length > 1 ? "s" : ""}
            </span>
          )}
        </div>

        {(warnings.length > 0 || recommendations.length > 0) && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-primary font-medium mt-2 hover:underline btn-press"
          >
            {expanded ? "Show less" : "Show details"}
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        )}

        {expanded && (
          <div className="mt-3 space-y-3 pt-3 border-t border-muted/20 animate-slide-up">
            {warnings.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-amber-600 flex items-center gap-1 mb-1.5">
                  <AlertTriangle className="h-3 w-3" />
                  Warnings
                </p>
                <ul className="space-y-1">
                  {warnings.map((w, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-amber-400 flex-shrink-0" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {recommendations.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-primary flex items-center gap-1 mb-1.5">
                  <Lightbulb className="h-3 w-3" />
                  Recommendations
                </p>
                <ul className="space-y-1">
                  {recommendations.map((r, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-primary flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.imageUrl && (
              <div className="mt-2 rounded-xl overflow-hidden">
                <img
                  src={analysis.imageUrl}
                  alt="Analyzed Label"
                  className="w-full h-32 object-cover"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
