import styled, { css } from 'styled-components';

interface IStyledProps {
  gap: number;
  left: number;
  top: number;
}

export const ItemOuter = styled.div`
  box-sizing: border-box;
  position: absolute;
  padding: ${({ gap }: IStyledProps) => `${gap}px`};

  ${({ left, top }: IStyledProps) => css`
    transform: translate(${left}px, ${top}px);
  `}

  transition: transform .2s ease-out;
`;

export const ItemInner = styled.div`
  box-sizing: border-box;
  box-shadow: 0 0 0 2px #333748;
`;
