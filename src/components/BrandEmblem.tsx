import React from 'react';

interface BrandEmblemProps {
  size?: number;
}

export const BrandEmblem: React.FC<BrandEmblemProps> = ({ size = 72 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Noormsq Emblem"
  >
    <rect x="4" y="4" width="112" height="112" rx="24" fill="#163D2D" stroke="#C89B3C" strokeWidth="4" />
    <rect x="14" y="14" width="92" height="92" rx="16" stroke="#C89B3C" strokeWidth="2" strokeOpacity="0.65" />
    {/* Crescent */}
    <path
      d="M62 24C49.5 24 40 33.8 40 46C40 55.2 45.6 63.1 53.5 66.4C45.3 67.2 38 60.6 38 52C38 42.6 45.6 35 55 35C57.6 35 60.1 35.6 62.3 36.6C60.9 29.5 64 24 62 24Z"
      fill="#C89B3C"
    />
    <path
      d="M66 28C57.5 29.2 51 36.5 51 45.5C51 55.4 59 63.4 68.9 63.4C73.6 63.4 77.9 61.6 81.1 58.6C76.7 65 69.2 69 60.8 69C47.7 69 37 58.3 37 45.2C37 33.3 45.8 23.5 57.3 22C61.2 21.5 64.2 24.4 66 28Z"
      fill="#C89B3C"
    />
    <polygon
      points="73,33 74.8,37.8 79.8,38.1 75.9,41.3 77.2,46.2 73,43.4 68.8,46.2 70.1,41.3 66.2,38.1 71.2,37.8"
      fill="#F7FAF8"
    />
    {/* Open Book */}
    <path
      d="M28 73C38 71 50 73.5 60 80C70 73.5 82 71 92 73V93C82 91 70 93.5 60 100C50 93.5 38 91 28 93V73Z"
      fill="#F7FAF8"
      stroke="#C89B3C"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <line x1="60" y1="80" x2="60" y2="100" stroke="#C89B3C" strokeWidth="2.5" />
    <path d="M34 80C41 79 49 80.5 55 84.5" stroke="#163D2D" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M34 86C41 85 49 86.5 55 90.5" stroke="#163D2D" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M86 80C79 79 71 80.5 65 84.5" stroke="#163D2D" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M86 86C79 85 71 86.5 65 90.5" stroke="#163D2D" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
