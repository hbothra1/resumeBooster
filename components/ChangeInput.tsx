'use client';

interface ChangeInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function ChangeInput({ value, onChange, disabled }: ChangeInputProps) {
  return (
    <div className="space-y-2">
      <label htmlFor="instructions" className="block text-sm font-medium text-gray-700">
        AI Change Instructions
      </label>
      <textarea
        id="instructions"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Enter the changes you want to make to your resume. For example:&#10;Change 'Software Engineer' to 'Senior Software Engineer'&#10;Update '5 years of experience' to '7 years of experience'&#10;Replace 'Bachelor's Degree' with 'Master's Degree in Computer Science'"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-y min-h-[150px]"
        rows={6}
      />
      <p className="text-xs text-gray-500">
        Describe the changes you want to make in plain English. The AI will identify the exact text to change.
      </p>
    </div>
  );
}

