import { NextResponse } from 'next/server';

/** Report generation route contract for PDF generation pipeline. */
export async function POST(_: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({ transaction_id: params.id, report_status: 'queued', report_type: 'Condo Approval Readiness Report' }, { status: 202 });
}
