import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

export interface TextWithFormatting {
  text: string;
  isBold?: boolean;
  isItalic?: boolean;
  fontSize?: number;
  color?: string;
  alignment?: AlignmentType;
}

export interface DocumentNode {
  type: 'paragraph' | 'heading';
  runs: TextRun[];
  alignment?: AlignmentType;
  heading?: HeadingLevel;
}

/**
 * Extract text from DOCX file while preserving formatting information
 */
export async function extractTextWithFormatting(fileBuffer: Buffer): Promise<{
  plainText: string;
  nodes: DocumentNode[];
}> {
  const result = await mammoth.extractRawText({ buffer: fileBuffer });
  const plainText = result.value;
  
  // For now, return plain text and basic structure
  // We'll enhance this to preserve more formatting
  const nodes: DocumentNode[] = [];
  const paragraphs = plainText.split('\n').filter(p => p.trim());
  
  paragraphs.forEach((para) => {
    nodes.push({
      type: 'paragraph',
      runs: [new TextRun(para)],
    });
  });
  
  return { plainText, nodes };
}

/**
 * Create a new DOCX document with applied changes
 */
export async function createModifiedDocx(
  originalBuffer: Buffer,
  changes: Map<string, string>
): Promise<Buffer> {
  // Extract original structure
  const { nodes } = await extractTextWithFormatting(originalBuffer);
  
  // Apply changes to nodes
  const modifiedNodes = nodes.map((node) => {
    const modifiedRuns = node.runs.map((run) => {
      let text = run.text;
      
      // Apply all changes
      changes.forEach((newText, oldText) => {
        if (text.includes(oldText)) {
          text = text.replace(oldText, newText);
        }
      });
      
      return new TextRun({
        text,
        bold: run.bold,
        italics: run.italics,
        size: run.size,
        color: run.color,
      });
    });
    
    return new Paragraph({
      children: modifiedRuns,
      alignment: node.alignment,
      heading: node.heading,
    });
  });
  
  const doc = new Document({
    sections: [{
      children: modifiedNodes,
    }],
  });
  
  return await Packer.toBuffer(doc);
}

/**
 * Extract plain text from DOCX for LLM processing
 */
export async function extractPlainText(fileBuffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer: fileBuffer });
  return result.value;
}

