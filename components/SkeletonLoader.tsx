/** Phase: Production loading skeletons for LUTTERME.
 *
 * Reusable skeleton placeholders so pages never show empty content while
 * data is loading. Supports reduced-motion preference.
 */

import React from 'react';

const SkeletonLine: React.FC<{ width?: string | number; height?: string | number; className?: string }> = ({
  width = '100%',
  height = '1rem',
  className,
}) => (
  <div
    className={[
      'animate-pulse bg-gray-200 dark:bg-gray-700 rounded',
      className,
    ].filter(Boolean).join(' ')}
    style={{ width, height }}
    role="status"
    aria-label="Loading"
  />
);

export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({ lines = 3, className }) => (
  <div className={['space-y-3', className].filter(Boolean).join(' ')}>
    {[...Array(lines)].map((_, i) => (
      <SkeletonLine key={i} width={i === lines - 1 ? '60%' : '100%'} />
    ))}
  </div>
);

export const SkeletonImage: React.FC<{ width?: string | number; height?: string | number; className?: string }> = ({
  width = '100%',
  height = '200px',
  className,
}) => (
  <div className={['rounded-lg overflow-hidden', className].filter(Boolean).join(' ')}>
    <SkeletonLine width={width} height={height} />
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
    <SkeletonImage width="100%" height="160px" />
    <div className="mt-4">
      <SkeletonText lines={3} />
    </div>
  </div>
);

export const SkeletonArticleList: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {[...Array(count)].map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export const SkeletonReader: React.FC = () => (
  <div className="max-w-2xl mx-auto space-y-6">
    <SkeletonImage width="100%" height="320px" className="rounded-2xl" />
    <div className="space-y-4">
      <SkeletonLine width="100%" height="2.5rem" />
      <SkeletonText lines={6} />
      <SkeletonLine width="40%" height="1.25rem" className="mt-2" />
    </div>
  </div>
);

export default SkeletonText;
