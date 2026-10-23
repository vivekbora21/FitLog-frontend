import { CalendarCheck } from 'lucide-react';
import { GymOwnerPlaceholderPage } from '@/components/gym-owner/GymOwnerPlaceholderPage';

export default function AttendancePage() {
  return (
    <GymOwnerPlaceholderPage
      title="Attendance"
      subtitle="Track member check-ins and class attendance."
      icon={CalendarCheck}
      message="Detailed attendance tracking and check-in history are coming to this module soon. Today's check-in count is already visible on the Dashboard."
    />
  );
}
