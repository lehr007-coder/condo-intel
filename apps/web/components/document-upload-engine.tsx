'use client';

import { useState } from 'react';

const ALLOWED = ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png'];

/** Drag/drop multi-file upload interface for condo document ingestion. */
export function DocumentUploadEngine() {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<string>('Idle');

  function onFiles(input: FileList | null) {
    if (!input) return;
    const accepted = Array.from(input).filter((file) => ALLOWED.includes(file.type));
    setFiles((prev) => [...prev, ...accepted]);
  }

  async function submit() {
    setStatus('Sending metadata to ingestion...');
    for (const file of files) {
      await fetch('/api/upload', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          event_id: crypto.randomUUID(),
          tenant_id: 'tenant-demo',
          transaction_id: 'tx-demo',
          document_id: crypto.randomUUID(),
          uploaded_documents: files.map((f) => f.name),
          file: { name: file.name, mime_type: file.type, size: file.size }
        })
      });
    }
    setStatus('Queued for extraction.');
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Document Upload Engine</h2>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFiles(e.dataTransfer.files);
        }}
        style={{ border: '2px dashed #8CC63E', borderRadius: 12, padding: 20, marginBottom: 12 }}
      >
        Drag and drop PDF, DOCX, JPG, PNG files
      </div>
      <input type="file" multiple onChange={(e) => onFiles(e.target.files)} />
      <ul>
        {files.map((f) => <li key={f.name}>{f.name}</li>)}
      </ul>
      <button onClick={submit} style={{ background: '#BED62F', border: 0, borderRadius: 8, padding: '10px 14px', fontWeight: 700 }}>Queue Upload</button>
      <p>{status}</p>
    </div>
  );
}
