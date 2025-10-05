import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Parse markdown-like content and render with styling
  const renderContent = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let currentParagraph: string[] = [];
    let inBlockquote = false;
    let blockquoteContent: string[] = [];

    const flushParagraph = () => {
      if (currentParagraph.length > 0) {
        const paragraphText = currentParagraph.join(' ');
        elements.push(
          <p key={elements.length} className="mb-4 last:mb-0">
            {parseInlineFormatting(paragraphText)}
          </p>
        );
        currentParagraph = [];
      }
    };

    const flushBlockquote = () => {
      if (blockquoteContent.length > 0) {
        elements.push(
          <blockquote key={elements.length} className="border-l-4 border-indigo-600 pl-4 py-2 my-4 italic text-muted-foreground bg-indigo-50 dark:bg-indigo-950/30 rounded-r">
            {parseInlineFormatting(blockquoteContent.join(' '))}
          </blockquote>
        );
        blockquoteContent = [];
        inBlockquote = false;
      }
    };

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();

      // Handle headers
      if (trimmedLine.startsWith('## ')) {
        flushParagraph();
        flushBlockquote();
        const headerText = trimmedLine.substring(3);
        elements.push(
          <h3 key={elements.length} className="mt-6 mb-3 first:mt-0">
            {parseInlineFormatting(headerText)}
          </h3>
        );
      }
      // Handle blockquotes
      else if (trimmedLine.startsWith('> ')) {
        flushParagraph();
        if (!inBlockquote) {
          inBlockquote = true;
        }
        blockquoteContent.push(trimmedLine.substring(2));
      }
      // Handle bullet points
      else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        flushParagraph();
        flushBlockquote();
        const itemText = trimmedLine.substring(2);
        // Check if this is a continuation of a list
        if (elements.length > 0 && React.isValidElement(elements[elements.length - 1]) && elements[elements.length - 1].type === 'ul') {
          // Add to existing list
          const lastList = elements[elements.length - 1] as React.ReactElement;
          elements[elements.length - 1] = React.cloneElement(
            lastList,
            {},
            [
              ...React.Children.toArray(lastList.props.children),
              <li key={React.Children.count(lastList.props.children)} className="mb-2">
                {parseInlineFormatting(itemText)}
              </li>
            ]
          );
        } else {
          // Create new list
          elements.push(
            <ul key={elements.length} className="list-disc list-inside mb-4 space-y-2">
              <li>{parseInlineFormatting(itemText)}</li>
            </ul>
          );
        }
      }
      // Handle numbered lists
      else if (/^\d+\.\s/.test(trimmedLine)) {
        flushParagraph();
        flushBlockquote();
        const itemText = trimmedLine.replace(/^\d+\.\s/, '');
        // Check if this is a continuation of a list
        if (elements.length > 0 && React.isValidElement(elements[elements.length - 1]) && elements[elements.length - 1].type === 'ol') {
          // Add to existing list
          const lastList = elements[elements.length - 1] as React.ReactElement;
          elements[elements.length - 1] = React.cloneElement(
            lastList,
            {},
            [
              ...React.Children.toArray(lastList.props.children),
              <li key={React.Children.count(lastList.props.children)} className="mb-2">
                {parseInlineFormatting(itemText)}
              </li>
            ]
          );
        } else {
          // Create new list
          elements.push(
            <ol key={elements.length} className="list-decimal list-inside mb-4 space-y-2">
              <li>{parseInlineFormatting(itemText)}</li>
            </ol>
          );
        }
      }
      // Handle empty lines
      else if (trimmedLine === '') {
        flushParagraph();
        flushBlockquote();
      }
      // Regular text
      else {
        if (inBlockquote) {
          blockquoteContent.push(trimmedLine);
        } else {
          currentParagraph.push(trimmedLine);
        }
      }
    });

    flushParagraph();
    flushBlockquote();

    return elements;
  };

  const parseInlineFormatting = (text: string) => {
    const parts: React.ReactNode[] = [];
    let currentIndex = 0;
    let key = 0;

    // Match **bold** text
    const boldRegex = /\*\*([^*]+)\*\*/g;
    let match;
    let lastIndex = 0;

    while ((match = boldRegex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      // Add bold text
      parts.push(
        <strong key={`bold-${key++}`} className="font-semibold text-foreground">
          {match[1]}
        </strong>
      );
      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="prose prose-sm max-w-none dark:prose-invert">
      {renderContent(content)}
    </div>
  );
}
