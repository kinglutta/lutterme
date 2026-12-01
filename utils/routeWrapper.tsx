/** Phase: Production route wrapper with error boundary.
 *
 * Wraps lazy-loaded route components in an ErrorBoundary so a crash in one
 * page never takes down the entire reader experience.
 */

import React, { LazyExoticComponent } from 'react';
import ErrorBoundary from '../components/ErrorBoundary';

/** Wraps a lazy-loaded component in an ErrorBoundary with the default fallback UI. */
export function route<P extends object = Record<string, unknown>>(
  component: LazyExoticComponent<React.ComponentType<P>>
): React.FC<P> {
  const Component = component as unknown as React.ComponentType<P>;
  return (props: P) => (
    <ErrorBoundary>
      <Component {...props} />
    </ErrorBoundary>
  );
}
