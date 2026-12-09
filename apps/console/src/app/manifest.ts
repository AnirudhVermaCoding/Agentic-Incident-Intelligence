import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Agentic Incident Intelligence', short_name: 'Incident Intelligence', description: 'AI incident investigation and controlled remediation', start_url: '/', display: 'standalone', background_color: '#05080c', theme_color: '#22d3ee' };
}
