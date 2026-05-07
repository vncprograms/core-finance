"use client";

interface CoreLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  textColor?: string;
}

export function CoreLogo({ 
  className = "", 
  size = 32, 
  showText = false,
  textColor = "white"
}: CoreLogoProps) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      {}
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        {}
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          fill="url(#logoGradient)"
        />
        {}
        <circle 
          cx="50" 
          cy="50" 
          r="22" 
          fill="#0a0a0f"
        />
        {}
        <path 
          d="M72 28 L95 28 L95 72 L72 72 Z" 
          fill="#0a0a0f"
        />
      </svg>
      
      {}
      {showText && (
        <div 
          className="flex gap-[0.3em] mt-1 text-[0.5em] font-semibold tracking-[0.2em]"
          style={{ color: textColor }}
        >
          <span>C</span>
          <span>O</span>
          <span>R</span>
          <span>E</span>
        </div>
      )}
    </div>
  );
}
