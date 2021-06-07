import { memo, PropsWithChildren, useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { IPosition, ISize } from '../../types';

interface IPopOutProps {
  title: string;
  onClose: () => void;
  size: ISize;
  position: IPosition;
}

export const PopOutItem = memo(
  ({
    children,
    title,
    onClose,
    size,
    position,
  }: PropsWithChildren<IPopOutProps>) => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null);

    useEffect(() => {
      const features = `width=${size.width}, height=${size.height}, left=${position}, top=${position}`;
      const externalWindow = window.open('', '', features);

      let containerElement = null;
      if (externalWindow) {
        containerElement = externalWindow.document.createElement('div');
        externalWindow.document.body.appendChild(containerElement);

        // Copy the app's styles into the new window
        const stylesheets = Array.from(document.styleSheets);
        stylesheets.forEach(stylesheet => {
          const css = stylesheet;

          if (stylesheet.href) {
            const newStyleElement = document.createElement('link');
            newStyleElement.rel = 'stylesheet';
            newStyleElement.href = stylesheet.href;
            externalWindow.document.head.appendChild(newStyleElement);
          } else if (css && css.cssRules && css.cssRules.length > 0) {
            const newStyleElement = document.createElement('style');
            Array.from(css.cssRules).forEach(rule => {
              newStyleElement.appendChild(
                document.createTextNode(rule.cssText)
              );
            });
            externalWindow.document.head.appendChild(newStyleElement);
          }
        });

        externalWindow.document.title = title;

        // Make sure the window closes when the component unloads
        externalWindow.addEventListener('beforeunload', onClose);

        setContainer(containerElement);
      }

      return () => {
        if (externalWindow) {
          externalWindow.close();
        }
      };
    }, []);

    if (!container) {
      return null;
    }

    return ReactDOM.createPortal(children, container);
  }
);
