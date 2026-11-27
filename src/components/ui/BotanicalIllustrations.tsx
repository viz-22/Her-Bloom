import React from 'react';

export type IllustrationKind =
  | 'flower'
  | 'teddy'
  | 'butterfly'
  | 'heart'
  | 'star'
  | 'cloud';

interface IllustrationProps {
  kind: IllustrationKind;
  className?: string;
}

export const BotanicalIllustration: React.FC<IllustrationProps> = ({
  kind,
  className = 'w-20 h-20',
}) => {
  switch (kind) {
    case 'flower':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M60 98V60" stroke="#5A7A63" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M60 80C49 78 44 70 46 65C52 65 58 71 60 80Z"
            fill="#E8F2EB"
            stroke="#5A7A63"
            strokeWidth="1.8"
          />
          <circle cx="60" cy="34" r="13" fill="#F4DCE7" stroke="#493747" strokeWidth="1.6" />
          <circle cx="76" cy="46" r="13" fill="#F9EAF0" stroke="#493747" strokeWidth="1.6" />
          <circle cx="70" cy="64" r="13" fill="#F4DCE7" stroke="#493747" strokeWidth="1.6" />
          <circle cx="50" cy="64" r="13" fill="#F9EAF0" stroke="#493747" strokeWidth="1.6" />
          <circle cx="44" cy="46" r="13" fill="#F4DCE7" stroke="#493747" strokeWidth="1.6" />
          <circle cx="60" cy="51" r="9" fill="#F9EEDC" stroke="#493747" strokeWidth="1.6" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M58 55C46 34 23 32 23 49C23 61 40 66 56 61"
            fill="#EDE8FA"
            stroke="#493747"
            strokeWidth="1.8"
          />
          <path
            d="M62 55C74 34 97 32 97 49C97 61 80 66 64 61"
            fill="#EDE8FA"
            stroke="#493747"
            strokeWidth="1.8"
          />
          <path
            d="M57 62C42 66 30 78 36 88C43 96 55 83 59 70"
            fill="#F4DCE7"
            stroke="#493747"
            strokeWidth="1.8"
          />
          <path
            d="M63 62C78 66 90 78 84 88C77 96 65 83 61 70"
            fill="#F4DCE7"
            stroke="#493747"
            strokeWidth="1.8"
          />
          <rect x="57.5" y="46" width="5" height="32" rx="2.5" fill="#493747" />
          <path d="M58 46C54 38 49 36 46 37" stroke="#493747" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M62 46C66 38 71 36 74 37" stroke="#493747" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'teddy':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <circle cx="38" cy="36" r="11" fill="#F9EEDC" stroke="#493747" strokeWidth="1.8" />
          <circle cx="82" cy="36" r="11" fill="#F9EEDC" stroke="#493747" strokeWidth="1.8" />
          <circle cx="38" cy="36" r="5" fill="#F4DCE7" />
          <circle cx="82" cy="36" r="5" fill="#F4DCE7" />
          <ellipse cx="60" cy="82" rx="24" ry="22" fill="#F9EEDC" stroke="#493747" strokeWidth="1.8" />
          <circle cx="60" cy="51" r="23" fill="#F9EEDC" stroke="#493747" strokeWidth="1.8" />
          <ellipse cx="60" cy="56" rx="10" ry="8" fill="#FFF9F1" stroke="#493747" strokeWidth="1.4" />
          <circle cx="51" cy="46" r="2.2" fill="#493747" />
          <circle cx="69" cy="46" r="2.2" fill="#493747" />
          <ellipse cx="60" cy="54" rx="3" ry="2" fill="#7A4B6A" />
          <path
            d="M54 80C54 76.5 58 75 60 78C62 75 66 76.5 66 80C66 84 60 88 60 88C60 88 54 84 54 80Z"
            fill="#F4DCE7"
            stroke="#493747"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'heart':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M60 93C60 93 24 71 24 46C24 33.5 34 25 45.5 25C53 25 58 29 60 34C62 29 67 25 74.5 25C86 25 96 33.5 96 46C96 71 60 93 60 93Z"
            fill="#F4DCE7"
            stroke="#493747"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M36 43C37.5 37.5 41.5 34 46.5 33.5"
            stroke="#FFF9F1"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'star':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M60 20L69.5 46.5L97 48.5L75.5 66.5L82.5 94L60 78.5L37.5 94L44.5 66.5L23 48.5L50.5 46.5L60 20Z"
            fill="#F9EEDC"
            stroke="#493747"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="88" cy="27" r="3" fill="#EDE8FA" stroke="#493747" strokeWidth="1.2" />
          <circle cx="28" cy="79" r="2.5" fill="#F4DCE7" stroke="#493747" strokeWidth="1.2" />
        </svg>
      );

    case 'cloud':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M36 80H86C94.5 80 100 73.5 100 66C100 58.8 94.5 53 87.5 52.3C85.5 40 75 31 62 31C50 31 40 39 37.2 50C28.8 51 22 57.5 22 66C22 73.8 28.2 80 36 80Z"
            fill="#EDE8FA"
            stroke="#493747"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M46 90V96M60 90V98M74 90V96" stroke="#806D7C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};
