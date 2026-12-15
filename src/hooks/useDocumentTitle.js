import { useEffect } from 'react';

/**
 * Custom Hook: useDocumentTitle
 * Sets the document.title dynamically and restores previous on unmount.
 */
export function useDocumentTitle(title, prefix = 'Inkwell — ') {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title ? `${prefix}${title}` : 'Inkwell — An Editorial Space for Curious Minds';

    return () => {
      document.title = previousTitle;
    };
  }, [title, prefix]);
}

export default useDocumentTitle;
