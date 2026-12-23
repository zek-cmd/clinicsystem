import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in | Clinic Patient Record System",
};

export default async function LoginPage() {
  // Already signed in? No need to see the form again.
  const session = await getSession();
  if (session) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-6 flex items-center gap-3">
          <img
            src="/img/softnet.png"
            alt="SOFTNET Information Technology Center, Inc. logo"
            width={44}
            height={44}
            className="h-11 w-11 overflow-hidden block"
          />
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              🏥 Clinic Staff Sign in
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              SOFTNET Information Technology Center, Inc.
            </p>
          </div>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
