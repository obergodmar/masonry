import React from 'react';
import { hydrateRoot } from 'react-dom/client';

import './stories/styles.css';

import { Example } from './example';

const container = document.getElementById('root');
hydrateRoot(
  container!,
  <React.StrictMode>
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
    </div>
  </React.StrictMode>,
);
