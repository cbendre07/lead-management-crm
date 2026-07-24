import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white border-t border-border py-4 mt-auto text-center text-xs text-muted-foreground">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-center gap-2">
        <span>© {new Date().getFullYear()} CRM Admin Panel.</span>
        <span className="hidden sm:inline">•</span>
        <span>
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-600 hover:underline font-medium transition-colors"
          >
            Built for Digital Heroes Training Task
          </a>
        </span>
      </div>
    </footer>
  );
};
