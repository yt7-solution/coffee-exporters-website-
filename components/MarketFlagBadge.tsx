/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';

interface MarketFlagBadgeProps {
  src: string;
  code: string;
}

export function MarketFlagBadge({ src, code }: MarketFlagBadgeProps) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="relative inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-cream bg-espresso text-xs font-bold tracking-wider text-cream shadow-[0_3px_10px_rgba(31,19,14,0.18)]">
      {!failed ? (
        <img
          src={src}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{code}</span>
      )}
    </span>
  );
}
