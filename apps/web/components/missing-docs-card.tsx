export function MissingDocsCard() {
  return (
    <div className="rounded-2xl border border-gray-200 p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Missing Documents</h2>
      <ul className="mt-2 list-disc pl-6 text-sm text-gray-700">
        <li>Bank statements (last 2 months)</li>
        <li>Background authorization form</li>
      </ul>
    </div>
  );
}
