export function downloadBlob(blob: Blob, fileName: string): void {
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(blob);

    try {
        anchor.href = url;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
    } finally {
        anchor.remove();
        URL.revokeObjectURL(url);
    }
}
