import React from 'react';

interface SkipToContentLinkProps {
  targetId?: string;
  label?: string;
}

export const SkipToContentLink: React.FC<SkipToContentLinkProps> = ({
  targetId = 'main-content',
  label = 'Skip to main content'
}) => (
  <a
    href={`#${targetId}`}
    aria-label={label}
    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
  >
    {label}
  </a>
);

export default SkipToContentLink;
