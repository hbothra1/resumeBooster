# Resume Booster

AI-powered resume editing tool that applies changes to your DOCX resume while preserving all formatting.

## Features

- 🎯 **Semantic Text Matching**: Uses AI to intelligently identify what needs to change
- 📄 **Formatting Preservation**: Maintains fonts, styles, alignment, and document structure
- 💬 **Plain English Instructions**: Describe changes naturally, no special formatting needed
- ⚡ **Instant Processing**: Get your modified resume in seconds

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ResumeBooster
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env.local
```

4. Edit `.env.local` and add your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
USE_OPENAI=true
OPENAI_MODEL=gpt-4-turbo-preview
```

### Running the Application

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Upload your DOCX resume and enter change instructions

## How to Use

1. **Upload Resume**: Drag and drop or select your DOCX resume file
2. **Enter Instructions**: Describe the changes you want in plain English
   - Example: "Change 'Software Engineer' to 'Senior Software Engineer'"
   - Example: "Update '5 years of experience' to '7 years of experience'"
3. **Process**: Click "Process Resume" and wait for processing
4. **Download**: Your modified resume will download automatically

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **DOCX Processing**: Mammoth.js, docx library
- **AI**: OpenAI API (GPT-4)

## Project Structure

```
app/
  page.tsx                 # Main UI page
  api/
    process-resume/
      route.ts            # API endpoint
lib/
  docx-processor.ts       # DOCX parsing and extraction
  llm-matcher.ts         # AI-powered change identification
  change-applier.ts      # Apply changes with formatting
components/
  FileUploader.tsx       # File upload component
  ChangeInput.tsx        # Instructions input component
```

## Configuration

### Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `USE_OPENAI`: Set to `true` to enable OpenAI (default: `true`)
- `OPENAI_MODEL`: Model to use (default: `gpt-4-turbo-preview`)

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Limitations

- Currently supports DOCX format only (PDF support coming soon)
- Formatting preservation works best with standard Word documents
- Complex formatting (nested tables, advanced styles) may require manual review

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

