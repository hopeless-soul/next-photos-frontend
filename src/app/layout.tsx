import type { Metadata } from 'next';
import MuiProvider from '@/components/providers/MuiProvider';
import QueryProvider from '@/components/providers/QueryProvider';

export const metadata: Metadata = {
  title: 'Photos App',
  description: 'Share your photos',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <MuiProvider>
            {children}
          </MuiProvider>
        </QueryProvider>
      </body>
    </html>
  );
}