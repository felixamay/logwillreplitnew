import { Link } from "wouter";

interface LogoProps {
  className?: string;
  variant?: "default" | "compact" | "light";
  showText?: boolean;
}

export function Logo({ className = "", variant = "default", showText = true }: LogoProps) {
  const logoContent = (
    <div className={`flex items-center group ${className}`}>
      {/* PayPal-style integrated logo design */}
      <div className="relative">
        <svg 
          width={showText ? (variant === "compact" ? "120" : "140") : "40"} 
          height={variant === "compact" ? "32" : "36"} 
          viewBox={showText ? "0 0 140 36" : "0 0 40 36"} 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="transition-all duration-300 hover:scale-105"
        >
          <defs>
            {/* PayPal-inspired gradients */}
            <linearGradient id="paypalBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#1E40AF" />
            </linearGradient>
            <linearGradient id="paypalDarkBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <filter id="subtleShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.1"/>
            </filter>
          </defs>
          
          {/* Overlapping L monogram - inspired by PayPal's PP design */}
          <g filter="url(#subtleShadow)">
            {/* First L - Primary blue */}
            <path
              d="M6 4 C10 4 13 7 13 11 L13 22 C13 26 10 29 6 29 L4 29 C2 29 1 27 1 25 L1 7 C1 5 2 4 4 4 L6 4 Z M7 8 L7 25 L11 25 L11 11 C11 9 9 8 7 8 Z"
              fill="url(#paypalBlue)"
            />
            
            {/* Second L - Darker blue, overlapping */}
            <path
              d="M15 7 C19 7 22 10 22 14 L22 25 C22 29 19 32 15 32 L13 32 C11 32 10 30 10 28 L10 10 C10 8 11 7 13 7 L15 7 Z M16 11 L16 28 L20 28 L20 14 C20 12 18 11 16 11 Z"
              fill="url(#paypalDarkBlue)"
            />
            
            {/* Overlap highlight - creates the intersection effect */}
            <path
              d="M10 10 L13 10 L13 22 L10 22 Z"
              fill="#3B82F6"
              opacity="0.8"
            />
          </g>
          
          {/* Integrated wordmark - PayPal style */}
          {showText && (
            <text 
              x="30" 
              y="24" 
              className={`fill-current ${variant === "light" ? "text-white" : "text-gray-900 dark:text-white"}`}
              style={{ 
                fontFamily: 'Work Sans, Inter, sans-serif',
                fontSize: variant === "compact" ? '16px' : '18px',
                fontWeight: '700',
                letterSpacing: '-0.01em'
              }}
            >
              Logwill
            </text>
          )}
        </svg>
      </div>
    </div>
  );

  return (
    <Link href="/" className="hover:opacity-80 transition-opacity cursor-pointer">
      {logoContent}
    </Link>
  );
}