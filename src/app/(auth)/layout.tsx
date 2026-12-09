import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full items-start justify-center overflow-x-hidden bg-[#D9EAE6] px-4 py-6 sm:items-center sm:px-6 sm:py-8">
      <main className="relative flex w-full justify-center">
        <section className="my-auto w-full max-w-[440px] rounded-3xl border border-[#C4DDD7] bg-white px-6 py-7 shadow-2xl ring-1 ring-black/5 sm:p-8">
          {children}
        </section>
      </main>
    </div>
  );
}
