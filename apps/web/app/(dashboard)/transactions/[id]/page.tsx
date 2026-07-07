import { RiskSummaryCard } from '@/components/risk-summary-card';
import { MissingDocsCard } from '@/components/missing-docs-card';
import { DocumentUploadEngine } from '@/components/document-upload-engine';

export default function TransactionPage() {
  return (
    <main className="min-h-screen bg-white p-6 md:p-10">
      <h1 className="mb-6 text-3xl font-semibold text-[#585A5C]">Transaction Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <RiskSummaryCard />
        <MissingDocsCard />
      </div>
      <div className="mt-6">
        <DocumentUploadEngine />
      </div>
    </main>
  );
}
