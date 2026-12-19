import React, { useEffect, useState } from 'react';
import { AVATAR_OPTIONS } from '../constants/theme';
import { getAssetObjectUrl } from '../services/mediaCache';

interface AvatarBadgeProps {
  avatarId: string;
  photoAssetKey?: string;
  photoUrl?: string;
  size?: number;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({ avatarId, photoAssetKey, photoUrl, size = 56 }) => {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(photoUrl || null);

  useEffect(() => {
    let active = true;
    let revokeUrl: string | null = null;
    if (photoAssetKey) {
      getAssetObjectUrl(photoAssetKey).then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        revokeUrl = url;
        setResolvedUrl(url || photoUrl || null);
      });
    } else {
      setResolvedUrl(photoUrl || null);
    }
    return () => {
      active = false;
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    };
  }, [photoAssetKey, photoUrl]);

  const option = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];

  if (resolvedUrl) {
    return (
      <img
        src={resolvedUrl}
        alt="Profile"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          border: '2.5px solid #C89B3C',
          flexShrink: 0,
        }}
      />
    );
  }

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
