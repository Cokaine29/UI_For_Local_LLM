/**
 * Extract text content from uploaded files.
 * Supports: .txt, .md, .json, .csv, .js, .py, .html, .css, and images (base64).
 */

export async function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

export async function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      // strip data:image/...;base64, prefix
      const base64 = e.target.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function isImageFile(file) {
  return file.type.startsWith('image/');
}

export function isTextFile(file) {
  const textTypes = [
    'text/', 'application/json', 'application/javascript',
    'application/xml', 'application/csv',
  ];
  return textTypes.some(t => file.type.startsWith(t)) ||
    /\.(txt|md|json|csv|js|ts|jsx|tsx|py|java|cpp|c|h|css|html|xml|yaml|yml|sh|bat|rs|go|rb|php|swift|kt)$/i.test(file.name);
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function processFile(file) {
  if (isImageFile(file)) {
    const base64 = await readFileAsBase64(file);
    const url = URL.createObjectURL(file);
    return { type: 'image', name: file.name, base64, url, size: file.size, mimeType: file.type };
  }
  if (isTextFile(file)) {
    const text = await readFileAsText(file);
    return { type: 'text', name: file.name, text, size: file.size };
  }
  return { type: 'unknown', name: file.name, size: file.size };
}
