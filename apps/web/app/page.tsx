import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      <section className="mx-auto max-w-6xl p-8">
        <div className="rounded-3xl bg-[#585A5C] p-10 text-white">
          <h1 className="text-4xl font-bold">Condo Approval Intelligence</h1>
          <p className="mt-3 text-base text-gray-200">Standalone SaaS platform for condo document qualification and readiness scoring.</p>
          <Link href="/dashboard/transactions/tx-demo" className="mt-6 inline-block rounded-xl bg-[#BED62F] px-5 py-3 font-semibold text-black">Open Demo Dashboard</Link>
        </div>
      </section>
    </main>
  );
}
