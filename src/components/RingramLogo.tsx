import React from 'react';

interface RingramLogoProps {
  className?: string;
  animated?: boolean;
}

export const RingramLogo: React.FC<RingramLogoProps> = ({
  className = 'w-8 h-8',
  animated = false,
}) => {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="44"
        stroke="#ddb7ff"
        strokeDasharray="4 6"
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <circle cx="50" cy="50" r="35" stroke="url(#ringramGradOuter)" strokeWidth="3.5" />
      <circle
        cx="50"
        cy="50"
        r="25"
        stroke="#acedff"
        strokeDasharray="2 4"
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      <circle cx="50" cy="50" r="16" stroke="url(#ringramGradInner)" strokeWidth="3.5" />
      {animated && (
        <circle
          className="animate-ping"
          cx="50"
          cy="50"
          fill="#ddb7ff"
          r="6"
          style={{ transformOrigin: 'center', animationDuration: '3s' }}
        />
      )}
      <circle cx="50" cy="50" fill="#f0dbff" r="5" />
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="ringramGradOuter"
          x1="14"
          x2="86"
          y1="14"
          y2="86"
        >
          <stop stopColor="#4cd7f6" />
          <stop offset="0.5" stopColor="#ddb7ff" />
          <stop offset="1" stopColor="#fbabff" />
        </linearGradient>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="ringramGradInner"
          x1="33"
          x2="67"
          y1="33"
          y2="67"
        >
          <stop stopColor="#fbabff" />
          <stop offset="1" stopColor="#b76dff" />
        </linearGradient>
      </defs>
    </svg>
  );
};
