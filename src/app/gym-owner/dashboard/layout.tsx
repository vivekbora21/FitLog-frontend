import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gym Owner Dashboard',
};

export default function GymOwnerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
