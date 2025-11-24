import { useEffect, useState } from "react";

interface TypingMessageProps {
  text: string;
  speed?: number;
}

export function TypingMessage({ text, speed = 40 }: TypingMessageProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay before animation starts for better UX
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <p
        className={`text-sm whitespace-pre-wrap transition-all duration-${speed} ${
          isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-1"
        }`}
        style={{
          transitionDuration: `${speed}ms`,
          animation: isVisible ? `fadeInUp ${speed}ms ease-out` : "none",
        }}
      >
        {text}
      </p>
    </div>
  );
}
