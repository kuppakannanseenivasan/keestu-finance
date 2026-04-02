import { createContext, useContext } from 'react';

const BookNavigationContext = createContext({
  navigateWithTurns: () => {}
});

export function BookNavigationProvider({ value, children }) {
  return <BookNavigationContext.Provider value={value}>{children}</BookNavigationContext.Provider>;
}

export function useBookNavigation() {
  return useContext(BookNavigationContext);
}
