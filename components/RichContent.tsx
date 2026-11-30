import React, { useMemo, useState } from 'react';
import { Category } from '../types';
import { createAnimatedArtwork } from '../services/articleArtwork';

/**
 * Renders publisher-supplied HTML without dangerouslySetInnerHTML.
 * Only a small whitelist of editorial tags survives, scripts and event
 * handlers are discarded, and every link/image is protocol-checked.
 */
const ALLOWED_TAGS = new Set([
  'P', 'BR', 'HR', 'H2', 'H3', 'H4', 'STRONG', 'B', 'EM', 'I', 'U',
  'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'IMG', 'FIGURE', 'FIGCAPTION', 'DIV', 'SPAN',
]);

const safeUrl = (value: string | null | undefined): string | undefined => {
  if (!value) return undefined;
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
};

const SafeImage: React.FC<{
  src: string;
  alt: string;
  category: Category;
  seed: string;
}> = ({ src, alt, category, seed }) => {
  const [failed, setFailed] = useState(false);
  const resolved = safeUrl(src);

  if (failed || !resolved) {
    return (
      <img
        src={createAnimatedArtwork(category, seed)}
        alt={`${alt} — animated LUTTERME artwork`}
        loading="lazy"
        className="my-5 w-full rounded-xl border border-gray-100 dark:border-gray-800"
      />
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="my-5 w-full rounded-xl border border-gray-100 dark:border-gray-800"
    />
  );
};

const renderNodes = (
  nodes: NodeListOf<ChildNode>,
  prefix: string,
  category: Category,
  seed: string
): React.ReactNode[] =>
  Array.from(nodes).map((node, index) =>
    renderNode(node, `${prefix}-${index}`, category, seed)
  );

const renderNode = (
  node: Node,
  key: string,
  category: Category,
  seed: string
): React.ReactNode => {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const element = node as HTMLElement;
  const tag = element.tagName;
  const children = renderNodes(element.childNodes, key, category, seed);

  // Unknown wrappers (sections, article wrappers, etc.) keep their text but
  // never introduce their own styling or behaviour.
  if (!ALLOWED_TAGS.has(tag)) {
    return <React.Fragment key={key}>{children}</React.Fragment>;
  }

  switch (tag) {
    case 'BR':
      return <br key={key} />;
    case 'HR':
      return <hr key={key} className="my-6 border-gray-200 dark:border-gray-700" />;
    case 'A': {
      // Publisher links stay as readable references inside the app. The
      // original source is offered separately as a copyable attribution.
      const href = safeUrl(element.getAttribute('href'));
      return (
        <span
          key={key}
          title={href ? `Publisher reference: ${href}` : undefined}
          className="font-semibold text-ghana-red decoration-ghana-yellow/60 underline-offset-2"
        >
          {children}
        </span>
      );
    }
    case 'IMG':
      return (
        <SafeImage
          key={key}
          src={element.getAttribute('src') || ''}
          alt={element.getAttribute('alt') || 'Publisher image'}
          category={category}
          seed={seed}
        />
      );
    case 'H2':
      return (
        <h2 key={key} className="mb-3 mt-8 text-2xl font-black text-gray-900 dark:text-white">
          {children}
        </h2>
      );
    case 'H3':
      return (
        <h3 key={key} className="mb-2 mt-6 text-xl font-bold text-gray-900 dark:text-white">
          {children}
        </h3>
      );
    case 'H4':
      return (
        <h4 key={key} className="mb-2 mt-5 text-lg font-bold text-gray-900 dark:text-white">
          {children}
        </h4>
      );
    case 'UL':
      return <ul key={key} className="my-4 list-disc space-y-2 pl-6">{children}</ul>;
    case 'OL':
      return <ol key={key} className="my-4 list-decimal space-y-2 pl-6">{children}</ol>;
    case 'LI':
      return <li key={key} className="leading-relaxed">{children}</li>;
    case 'BLOCKQUOTE':
      return (
        <blockquote
          key={key}
          className="my-5 border-l-4 border-ghana-yellow bg-yellow-50/60 py-2 pl-4 italic text-gray-700 dark:bg-yellow-900/10 dark:text-gray-300"
        >
          {children}
        </blockquote>
      );
    case 'P':
      return <p key={key} className="mb-4 leading-8">{children}</p>;
    default:
      return <React.Fragment key={key}>{children}</React.Fragment>;
  }
};

interface RichContentProps {
  html: string;
  category: Category;
  seed: string;
  className?: string;
}

const RichContent: React.FC<RichContentProps> = ({ html, category, seed, className = '' }) => {
  const nodes = useMemo(() => {
    if (typeof DOMParser === 'undefined') return null;
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    return renderNodes(parsed.body.childNodes, 'rich', category, seed);
  }, [html, category, seed]);

  if (!nodes) {
    return <div className={`whitespace-pre-line ${className}`}>{html.replace(/<[^>]*>/g, ' ')}</div>;
  }

  return <div className={className}>{nodes}</div>;
};

export default RichContent;
