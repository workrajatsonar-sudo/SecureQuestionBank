import { useEffect, useState } from "react";

interface TypingMessageProps {
  text: string;
  speed?: number;
}

export function TypingMessage({ text, speed = 30 }: TypingMessageProps) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <div>
      <p className="text-sm whitespace-pre-wrap">{displayedText}</p>
      {displayedText.length < text.length && (
        <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse"></span>
      )}
    </div>
  );
}
