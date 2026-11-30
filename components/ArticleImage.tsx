import React, { useEffect, useMemo, useState } from 'react';
import { Article } from '../types';
import { createAnimatedArtwork } from '../services/articleArtwork';

interface ArticleImageProps {
  article: Pick<Article, 'id' | 'category' | 'imageUrl' | 'title'>;
  alt?: string;
  className?: string;
}

/**
 * Shows the image supplied by the publisher feed when it loads. If it is
 * missing or blocked, falls back to deterministic local animated artwork.
 */
const ArticleImage: React.FC<ArticleImageProps> = ({ article, alt, className }) => {
  const fallback = useMemo(
    () => createAnimatedArtwork(article.category, article.id),
    [article.category, article.id]
  );
  const [source, setSource] = useState(article.imageUrl || fallback);

  useEffect(() => {
    setSource(article.imageUrl || fallback);
  }, [article.imageUrl, fallback]);

  return (
    <img
      src={source}
      alt={alt || article.title || 'Story artwork'}
      className={className}
      loading="lazy"
      onError={() => setSource(fallback)}
    />
  );
};

export default ArticleImage;
