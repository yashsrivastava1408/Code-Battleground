import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { ContestView } from '@/features/ContestView';
import { api } from '@/lib/api';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ContestPage({ params }: PageProps) {
  const { id } = await params;
  const contest = await api<any>(`/contests/${id}`).catch(() => null);

  if (!contest) {
    notFound();
  }

  return (
    <AppShell>
      <ContestView contest={contest} />
    </AppShell>
  );
}
