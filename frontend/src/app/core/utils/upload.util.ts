export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // matches backend limit (10 MB)

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const DOC_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

/** Returns an error message if the file is not acceptable, otherwise null. */
export function validateUpload(file: File, allowedTypes: string[], label: string): string | null {
  if (!allowedTypes.includes(file.type)) return `Unsupported file type. Please choose a valid ${label}.`;
  if (file.size > MAX_UPLOAD_SIZE) return 'File is larger than 10 MB. Please choose a smaller one.';
  return null;
}

/** Human-readable message for a failed upload request. */
export function uploadErrorMessage(err: any): string {
  if (err?.status === 0) return 'Server unreachable (it may be waking up). Please try again in a minute.';
  return err?.error?.message || 'Upload failed';
}
