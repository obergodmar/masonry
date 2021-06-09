import styled from 'styled-components';

interface IStyledProps {
  dataIndex: number;
  left: number;
  top: number;
  width: number;
}

export const ItemOuter = styled.div.attrs(
  ({ dataIndex, left, top, width }: IStyledProps) => ({
    'data-index': dataIndex,
    style: {
      maxWidth: width,
      minWidth: width,
      transform: `translate(${left}px, ${top}px`,
      width,
    },
  })
)<IStyledProps>`
  box-sizing: border-box;
  position: absolute;

  transition: transform 0.2s ease-out, left 0.2s ease-out, top 0.2s ease-out;

  &::after {
    z-index: -1;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.4);
    opacity: 0;
    content: '';

    transition: opacity 0.2s ease-out;
  }

  &.droppable_current {
    &::after {
      z-index: 1;
      opacity: 1;
    }
  }
`;

export const ItemInner = styled.div`
  box-sizing: border-box;
  box-shadow: 0 0 0 2px #333748;
`;
