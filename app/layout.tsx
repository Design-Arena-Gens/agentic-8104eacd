import './globals.css';
import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'YouTube Channel Planner',
  description: 'Plan, ideate, and schedule your YouTube content.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <header className="mb-8 flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">YouTube Channel Planner</h1>
            <a
              className="rounded-md bg-brand-600 px-4 py-2 text-white shadow hover:bg-brand-700"
              href="/"
            >
              Home
            </a>
          </header>
          {children}
          <footer className="mt-16 text-center text-xs text-slate-500">
            Built for efficient creators.
          </footer>
        </div>
      </body>
    </html>
  );
}
