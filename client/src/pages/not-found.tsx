import { Scan } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="page-bg flex items-center justify-center p-6">
      <div className="text-center space-y-6 animate-slide-up">
        <div className="h-20 w-20 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto">
          <Scan className="h-10 w-10 text-muted-foreground/40" />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-2">404</h1>
          <p className="text-muted-foreground">This page doesn't exist</p>
        </div>
        <Link href="/">
          <a className="inline-flex items-center gap-2 h-11 px-6 rounded-xl text-sm font-semibold text-white gradient-primary shadow-lg shadow-primary/20 btn-press hover:opacity-90 transition-opacity">
            Go Home
          </a>
        </Link>
      </div>
    </div>
  );
}
