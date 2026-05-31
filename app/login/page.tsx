import { auth, signIn } from '../../auth';
import { redirect } from 'next/navigation';

export default async function LoginPage() {
  const session = await auth();
  if (session) redirect('/issues');

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-md p-8 w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold mb-2">Bug Reports</h1>
        <p className="text-gray-500 mb-8 text-sm">Admin Dashboard — Group 5</p>
        <form
          action={async () => {
            'use server';
            await signIn('tcss460', { redirectTo: '/issues' });
          }}
        >
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Sign in with TCSS 460
          </button>
        </form>
      </div>
    </div>
  );
}
