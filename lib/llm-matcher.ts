import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.apiKey || process.env.OPENAI_API_KEY,
});

interface ChangeMapping {
  oldText: string;
  newText: string;
  context?: string;
}

/**
 * Use LLM to identify what text needs to be changed based on instructions
 */
export async function identifyChanges(
  resumeText: string,
  instructions: string
): Promise<ChangeMapping[]> {
  if (!process.env.USE_OPENAI || process.env.USE_OPENAI === 'false') {
    throw new Error('OpenAI is not enabled. Set USE_OPENAI=true in environment variables.');
  }

  const prompt = `You are a resume editor. Given a resume text and editing instructions, identify the exact text segments that need to be changed.

Resume Text:
${resumeText}

Editing Instructions:
${instructions}

Your task:
1. Identify the exact text segments in the resume that need to be changed
2. Determine what the new text should be based on the instructions
3. Return your response as a JSON array of objects, each with:
   - "oldText": the exact text segment from the resume to replace
   - "newText": the new text that should replace it
   - "context": (optional) surrounding context to help identify the right location if the text appears multiple times

Example response format (return ONLY the JSON array, no markdown or additional text):
[
  {
    "oldText": "Software Engineer",
    "newText": "Senior Software Engineer",
    "context": "Work Experience section"
  },
  {
    "oldText": "5 years of experience",
    "newText": "7 years of experience"
  }
]

IMPORTANT:
- Use EXACT text matches from the resume (case-sensitive)
- If text appears multiple times, use context to distinguish
- Preserve formatting indicators if present
- Return ONLY a valid JSON array, no markdown code blocks, no additional text`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'You are a precise resume editor that identifies exact text segments for replacement. Always return a valid JSON array.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) {
      throw new Error('No response from OpenAI');
    }

    // Parse the JSON response - try to extract array from response
    let parsed;
    try {
      parsed = JSON.parse(responseContent);
    } catch (e) {
      // Try to extract JSON from markdown code blocks if present
      const jsonMatch = responseContent.match(/```(?:json)?\s*(\[[\s\S]*\])\s*```/) || 
                       responseContent.match(/(\[[\s\S]*\])/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error('Invalid JSON response from LLM');
      }
    }
    
    // Handle both {changes: [...]} and direct array formats
    const changes = parsed.changes || (Array.isArray(parsed) ? parsed : [parsed]);
    
    if (!Array.isArray(changes)) {
      throw new Error('Invalid response format from LLM - expected array');
    }

    return changes.map((change: any) => ({
      oldText: change.oldText || change.old_text,
      newText: change.newText || change.new_text,
      context: change.context,
    }));
  } catch (error) {
    console.error('Error calling OpenAI:', error);
    throw new Error(`Failed to identify changes: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

