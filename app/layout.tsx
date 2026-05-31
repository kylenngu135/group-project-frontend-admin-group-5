import type { Metadata } from 'next';
import './globals.css';
import { auth, signOut } from '../auth';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Bug Reports — Group 5 Admin',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen text-gray-900">
        {session && (
          <header className="bg-white border-b px-6 py-3 flex items-center justify-between">
            <Link href="/issues" className="font-semibold text-gray-900">
              Bug Reports
            </Link>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{session.user?.email}</span>
              <form
                action={async () => {
                  'use server';
                  await signOut({ redirectTo: '/login' });
                }}
              >
                <button type="submit" className="hover:text-gray-800 transition">
                  Sign out
                </button>
              </form>
            </div>
          </header>
        )}
        <main>{children}</main>
      </body>
    </html>
  );
}
