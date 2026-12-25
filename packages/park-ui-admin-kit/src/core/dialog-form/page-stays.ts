import { createContext, useContext, useLayoutEffect, useRef } from 'react';

/**
 * For a layout that puts a new page at its top: called when the path has changed and the page is still the same.
 *
 * @package
 */
export const PageStaysContext = createContext<() => void>(() => undefined);

/**
 * A dialog on its own path opens and closes on top of a page that stays, whatever link led to it.
 *
 * @package
 */
export const usePageStaysUnder = (isOpen: boolean) => {
  const pageStays = useContext(PageStaysContext);
  const wasOpen = useRef(isOpen);
  useLayoutEffect(() => {
    if (wasOpen.current !== isOpen) {
      wasOpen.current = isOpen;
      pageStays();
    }
  }, [isOpen, pageStays]);
};
