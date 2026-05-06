export async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const pdfModule = await import('pdf-parse');
    // Handle both default and namespace exports
    const pdf = (pdfModule as any).default || (pdfModule as any);
    const buffer = Buffer.from(arrayBuffer);
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    throw error; // Throw the actual error instead of a generic one
  }
}
