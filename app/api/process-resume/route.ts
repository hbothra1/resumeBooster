import { NextRequest, NextResponse } from 'next/server';
import { extractPlainText } from '@/lib/docx-processor';
import { identifyChanges } from '@/lib/llm-matcher';
import { applyChangesWithFormatting } from '@/lib/change-applier';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const instructions = formData.get('instructions') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!instructions || instructions.trim().length === 0) {
      return NextResponse.json(
        { error: 'No instructions provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.name.endsWith('.docx') && file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a .docx file' },
        { status: 400 }
      );
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // Step 1: Extract plain text from DOCX
    const resumeText = await extractPlainText(fileBuffer);

    if (!resumeText || resumeText.trim().length === 0) {
      return NextResponse.json(
        { error: 'Could not extract text from resume. The file may be corrupted or empty.' },
        { status: 400 }
      );
    }

    // Step 2: Use LLM to identify changes
    const changes = await identifyChanges(resumeText, instructions);

    if (!changes || changes.length === 0) {
      return NextResponse.json(
        { error: 'No changes identified. Please check your instructions.' },
        { status: 400 }
      );
    }

    // Step 3: Apply changes to DOCX
    const modifiedBuffer = await applyChangesWithFormatting(fileBuffer, changes);

    // Step 4: Return modified DOCX file
    return new NextResponse(modifiedBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="resume-modified.docx"`,
      },
    });
  } catch (error) {
    console.error('Error processing resume:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return NextResponse.json(
      { error: `Failed to process resume: ${errorMessage}` },
      { status: 500 }
    );
  }
}

