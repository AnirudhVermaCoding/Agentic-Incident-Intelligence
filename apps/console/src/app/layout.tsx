import type { Metadata } from 'next';
import AppFrame from '@/components/AppFrame';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Agentic Incident Intelligence — AI Incident Control Plane',
    template: '%s | Agentic Incident Intelligence',
  },
  description: 'Evidence-driven incident investigation, AI reliability evaluation, and human-gated remediation built with LangGraph, pgvector, and OpenTelemetry.',
  keywords: ['SRE', 'LangGraph', 'AI agents', 'incident response', 'OpenTelemetry', 'pgvector'],
  authors: [{ name: 'Anirudh Verma', url: 'https://github.com/AnirudhVermaCoding' }, { name: 'Gautam Govind', url: 'https://github.com/Gautam2117' }],
  openGraph: {
    title: 'Agentic Incident Intelligence — AI Incident Control Plane',
    description: 'Investigate with evidence. Remediate with control.',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen flex flex-col">
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
