import { renderToString } from 'react-dom/server';

import './stories/styles.css';

import { Example } from './example';

export const render = () =>
  renderToString(
    <div
      style={{
        position: 'relative',
        height: '1000px',
        maxHeight: '1000px',
        width: '1000px',
        border: '2px solid #000',
        overflowY: 'scroll',
      }}
    >
      <Example
        baseWidth={180}
        gap={5}
        shouldPreservePositions={false}
        isDraggable={true}
        isSwappable={true}
        withAnimations={true}
      />
    </div>,
  );
