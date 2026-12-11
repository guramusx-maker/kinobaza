import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'კავშირი არ არის', robots: { index: false } };

export default function Offline() {
  return (
    <div className="wrap" style={{ paddingTop: 60, textAlign: 'center' }}>
      <h1>ინტერნეტთან კავშირი არ არის</h1>
      <p className="mute">ადრე ნანახი გვერდები ისევ იხსნება. სცადე თავიდან, როცა კავშირი აღდგება.</p>
      <p style={{ marginTop: 20 }}><Link className="btn pri" href="/">თავიდან ცდა</Link></p>
    </div>
  );
}
