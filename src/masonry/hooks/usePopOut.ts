import { createContext, memo, useContext, useMemo } from 'react';

import * as Masonry from 'types';

const PopOutValueContext = createContext<
  Masonry.PopOutValueContext | undefined
>(undefined);
export const PopOutValueProvider = memo(PopOutValueContext.Provider);
PopOutValueProvider.displayName = 'PopOutValueProvider';

const PopOutTriggerContext = createContext<
  Masonry.PopOutTriggerContext | undefined
>(undefined);
export const PopOutTriggerProvider = memo(PopOutTriggerContext.Provider);
PopOutTriggerProvider.displayName = 'PopOutTriggerProvider';

export function usePopOut() {
  const valueContext = useContext(PopOutValueContext);
  const triggerContext = useContext(PopOutTriggerContext);

  if (typeof valueContext === 'undefined' || !triggerContext) {
    throw new Error(
      'One of PopOutValueContext or PopOutTriggerContext is undefined! This sould never happen!',
    );
  }

  return useMemo(
    () => ({
      isPoppedOut: valueContext,
      onPopOut: triggerContext,
    }),
    [valueContext, triggerContext],
  );
}
