import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteChrome";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Admin sign in | CangguSwap" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <>
      <SiteHeader right={<span className="text-[13px] font-semibold text-muted">Admin</span>} />
      <main className="flex flex-1 items-center justify-center bg-surface px-5 py-16">
        <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-7 shadow-[0_20px_60px_-25px_rgba(17,24,39,0.25)]">
          <h1 className="text-xl font-bold tracking-tight">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Create and share testimony links.</p>
          <LoginForm />
        </div>
      </main>
    </>
  );
}
