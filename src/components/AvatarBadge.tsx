import React from 'react';
import { AVATAR_OPTIONS } from '../constants/theme';

interface AvatarBadgeProps {
  avatarId: string;
  size?: number;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({ avatarId, size = 56 }) => {
  const option = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: option.bg,
        color: option.fg,
        border: '2.5px solid #C89B3C',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.44),
        fontWeight: 700,
        flexShrink: 0,
      }}
      aria-label={option.label}
    >
      {option.symbol}
    </div>
  );
};
