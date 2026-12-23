import { splitHighlightSegments } from '../utils/searchHighlight';

interface HighlightTextProps {
  text: string;
  query: string;
}

export function HighlightText({ text, query }: HighlightTextProps) {
  const segments = splitHighlightSegments(text, query);

  if (segments.length === 1 && !segments[0].highlighted) {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={index}
            data-search-match="true"
            className="rounded-sm bg-[#FDE68A] px-0.5 text-[#0F172A] dark:bg-[#D4AF37]/35 dark:text-[#FFF8E1]"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}
