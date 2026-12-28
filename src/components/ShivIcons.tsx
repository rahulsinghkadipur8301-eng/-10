import React from 'react';

interface IconProps {
  className?: string;
  strokeWidth?: number;
}

/**
 * Custom outline SVG icon: Shiva Trishul with a small Damaru on the shaft.
 * Clean geometric stroke style matching Lucide icon weights.
 */
export const TrishulIcon: React.FC<IconProps> = ({ className = 'h-5 w-5', strokeWidth = 1.9 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {/* Central shaft */}
    <path d="M12 2.5v19" />
    {/* Left & right prongs */}
    <path d="M6.5 5.2c0 3.7 2 6.3 5.5 6.3s5.5-2.6 5.5-6.3" />
    {/* Prong outward curves */}
    <path d="M5.2 6.2L6.5 4.8l1.3 1.4" />
    <path d="M16.2 6.2l1.3-1.4 1.3 1.4" />
    {/* Central spear tip */}
    <path d="M10.4 4.5L12 2.2l1.6 2.3" />
    {/* Small Damaru hourglass across mid-shaft */}
    <path d="M9.1 14.3l5.8 3.2v-3.2l-5.8 3.2z" />
  </svg>
);

/**
 * Custom outline SVG icon: Circular Rudraksha Mala with distinct top Guru bead.
 */
export const RudrakshaMalaIcon: React.FC<IconProps> = ({ className = 'h-5 w-5', strokeWidth = 1.8 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {/* Mala thread */}
    <circle cx="12" cy="13" r="7.2" strokeOpacity="0.45" />
    {/* Representative counting beads around circle */}
    <circle cx="12" cy="5.8" r="1.45" fill="currentColor" stroke="none" />
    <circle cx="16.9" cy="7.6" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="19.1" cy="12.2" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="17.8" cy="17.1" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="13.7" cy="20" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="8.6" cy="19.4" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="5.4" cy="15.5" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="5.2" cy="10.4" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="7.9" cy="6.9" r="1.05" fill="currentColor" stroke="none" />
    {/* Guru bead tassel accent at top */}
    <path d="M12 2.4v1.9" />
  </svg>
);
