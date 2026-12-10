import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/authContext';
import { ThemeProvider } from '@/lib/themeContext';
import { RestTimerProvider } from '@/components/RestTimer';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'FitLog Pro — Precision Training, Nutrition & Gym Operations',
    template: '%s | FitLog Pro',
  },
  description:
    'Unified workout tracking, calorie and macro precision, trainer-client coaching, and multi-branch gym management across Web and Mobile.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <RestTimerProvider>
              {children}
            </RestTimerProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
