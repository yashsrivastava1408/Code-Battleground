import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { ProblemWorkspace } from '@/features/ProblemWorkspace';
import { api } from '@/lib/api';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProblemPage({ params }: PageProps) {
  const { slug } = await params;
  const problem = await api<any>(`/problems/${slug}`).catch(() => null);

  if (!problem) {
    notFound();
  }

  return (
    <AppShell>
      <ProblemWorkspace problem={problem} />
    </AppShell>
  );
}
