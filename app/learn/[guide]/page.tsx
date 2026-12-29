import type { Metadata } from 'next';
import GuideView from '@/components/learn/guide-view';
import { findGuide } from '@/content/training';

interface GuidePageProps {
  params: Promise<{ guide: string }>;
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const guide = findGuide((await params).guide);
  return guide ? { title: `${guide.entry.module} · Learning centre · Metis Care` } : {};
}

/** One module's guide: what it is for, every lesson step by step, and common questions. */
export default async function GuidePage({ params }: GuidePageProps) {
  const { guide } = await params;
  return <GuideView slug={guide} />;
}
