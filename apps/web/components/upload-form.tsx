'use client';

export function UploadForm() {
  return (
    <form>
      <input type="file" multiple />
      <button type="submit">Upload</button>
    </form>
  );
}
