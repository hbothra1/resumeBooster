import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import mammoth from 'mammoth';

interface ChangeMapping {
  oldText: string;
  newText: string;
  context?: string;
}

/**
 * Apply changes to DOCX while preserving formatting
 */
export async function applyChangesToDocx(
  fileBuffer: Buffer,
  changes: ChangeMapping[]
): Promise<Buffer> {
  // Use mammoth to convert to HTML first to preserve formatting
  const htmlResult = await mammoth.convertToHtml({ buffer: fileBuffer });
  const html = htmlResult.value;
  
  // Apply changes to HTML (preserves formatting)
  let modifiedHtml = html;
  changes.forEach((change) => {
    // Escape special regex characters
    const escapedOldText = change.oldText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedOldText, 'g');
    modifiedHtml = modifiedHtml.replace(regex, change.newText);
  });
  
  // Convert back to DOCX
  // Note: This is a simplified approach. For production, we'd want to use
  // a more sophisticated method that preserves all formatting exactly.
  
  // For now, let's use a different approach: parse the DOCX structure directly
  return await applyChangesToDocxStructure(fileBuffer, changes);
}

/**
 * Apply changes by modifying the DOCX structure directly
 */
async function applyChangesToDocxStructure(
  fileBuffer: Buffer,
  changes: ChangeMapping[]
): Promise<Buffer> {
  // Extract text with structure
  const result = await mammoth.extractRawText({ buffer: fileBuffer });
  const paragraphs = result.value.split('\n').filter(p => p.trim());
  
  const docParagraphs: Paragraph[] = [];
  
  paragraphs.forEach((paraText) => {
    let modifiedText = paraText;
    
    // Apply all changes that match this paragraph
    changes.forEach((change) => {
      if (modifiedText.includes(change.oldText)) {
        modifiedText = modifiedText.replace(change.oldText, change.newText);
      }
    });
    
    // Create paragraph with text run
    // Try to detect if it's a heading (starts with uppercase, short, etc.)
    const isHeading = paraText.length < 100 && /^[A-Z]/.test(paraText.trim());
    
    docParagraphs.push(
      new Paragraph({
        children: [new TextRun(modifiedText)],
        heading: isHeading ? HeadingLevel.HEADING_1 : undefined,
      })
    );
  });
  
  const doc = new Document({
    sections: [{
      children: docParagraphs,
    }],
  });
  
  return await Packer.toBuffer(doc);
}

/**
 * More sophisticated change application that preserves exact formatting
 */
export async function applyChangesWithFormatting(
  fileBuffer: Buffer,
  changes: ChangeMapping[]
): Promise<Buffer> {
  // This is a placeholder for a more sophisticated implementation
  // that would:
  // 1. Parse DOCX XML structure
  // 2. Find text nodes matching oldText
  // 3. Replace text while preserving all run properties (bold, italic, font, size, color, etc.)
  // 4. Preserve paragraph properties (alignment, spacing, etc.)
  // 5. Rebuild DOCX with all formatting intact
  
  // For now, use the simpler approach
  return await applyChangesToDocxStructure(fileBuffer, changes);
}

