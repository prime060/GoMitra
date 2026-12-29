'use client';

import React from 'react';

export type SurabhiExpression =
  | 'idle'
  | 'welcome'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'concerned'
  | 'acknowledged';

interface SurabhiAvatarProps {
  expression?: SurabhiExpression;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Consistent Surabhi (indigenous Indian Gir cow) companion artwork.
 * Supports animated breathing, blinking, gentle ear twitch, tail swish,
 * listening marigold ring, speaking pulse (synced to TTS), and calm concerned state.
 * Respects reduced-motion accessibility setting.
 */
export function SurabhiAvatar({
  expression = 'idle',
  size = 'md',
  reducedMotion = false,
  className = '',
}: SurabhiAvatarProps) {
  const animate = !reducedMotion && expression !== 'concerned';
  const isListening = expression === 'listening';
  const isSpeaking = expression === 'speaking';
  const isThinking = expression === 'thinking';
  const isConcerned = expression === 'concerned';
  const isWelcome = expression === 'welcome' || expression === 'acknowledged';

  const dimClass =
    size === 'sm'
      ? 'w-11 h-11'
      : size === 'md'
      ? 'w-14 h-14'
      : size === 'lg'
      ? 'w-20 h-20'
      : 'w-56 h-48 sm:w-64 sm:h-56 lg:w-72 lg:h-60';

  if (size === 'hero') {
    return (
      <div
        className={`relative select-none ${dimClass} ${className}`}
        aria-label={`Surabhi companion — ${expression}`}
      >
        {/* Subtle listening / speaking warm aura */}
        {(isListening || isSpeaking) && !reducedMotion && (
          <div
            className={`absolute inset-2 rounded-full pointer-events-none ${
              isListening
                ? 'bg-[#FFBD38]/30 animate-ping'
                : 'bg-[#DCE8CF]/45 animate-pulse'
            }`}
          />
        )}

        <svg
          viewBox="0 0 320 260"
          className={`w-full h-full drop-shadow-[0_14px_24px_rgba(23,59,41,0.28)] ${
            animate ? 'surabhi-breathe' : ''
          }`}
          role="img"
          aria-label="Surabhi, a gentle cream-white indigenous Indian Gir cow wearing a marigold necklace and small brass bell"
        >
          <defs>
            <linearGradient id="girBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFDF6" />
              <stop offset="60%" stopColor="#F5E9D3" />
              <stop offset="100%" stopColor="#E4CFB0" />
            </linearGradient>
            <linearGradient id="girEar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D7A173" />
              <stop offset="100%" stopColor="#B96839" />
            </linearGradient>
            <linearGradient id="girHorn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F3B30" />
              <stop offset="100%" stopColor="#8E6C52" />
            </linearGradient>
            <linearGradient id="bellGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE17D" />
              <stop offset="100%" stopColor="#C98A1C" />
            </linearGradient>
            <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#173B29" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#173B29" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft meadow ground shadow */}
          <ellipse cx="168" cy="232" rx="116" ry="18" fill="url(#groundShadow)" />

          {/* Resting tail */}
          <path
            d="M254 196 Q285 186 286 212 Q287 224 274 226"
            fill="none"
            stroke="#DFC7A5"
            strokeWidth="7"
            strokeLinecap="round"
            className={animate ? 'surabhi-tail' : ''}
            style={{ transformOrigin: '254px 196px' }}
          />
          <ellipse
            cx="273"
            cy="226"
            rx="8"
            ry="5"
            fill="#8D5838"
            className={animate ? 'surabhi-tail' : ''}
            style={{ transformOrigin: '254px 196px' }}
          />

          {/* Resting back & prominent Gir hump */}
          <path
            d="M84 188 Q90 128 156 122 Q178 96 206 106 Q230 116 244 148 Q264 176 254 206 Q244 224 196 226 L108 226 Q76 224 84 188 Z"
            fill="url(#girBody)"
            stroke="#D6BC99"
            strokeWidth="2"
          />
          {/* Subtle golden-brown shoulder shading */}
          <path
            d="M170 114 Q198 112 214 144 Q196 172 162 166 Q152 138 170 114 Z"
            fill="#D8B38B"
            opacity="0.28"
          />

          {/* Folded front legs */}
          <path
            d="M86 204 Q66 208 66 221 Q66 232 98 232 L144 232 Q156 232 156 222 Q156 212 136 212 L106 212"
            fill="#F4E7CF"
            stroke="#D4BA96"
            strokeWidth="2"
          />
          <ellipse cx="73" cy="224" rx="7" ry="5" fill="#5D4639" />
          <path
            d="M138 208 Q168 208 174 222 Q176 234 150 234 L126 234"
            fill="#EFE0C4"
            stroke="#D4BA96"
            strokeWidth="2"
          />

          {/* Neck & soft dewlap */}
          <path
            d="M108 114 Q126 146 116 196 Q142 204 166 184 Q174 142 158 106 Z"
            fill="url(#girBody)"
          />
          <path
            d="M116 154 Q106 182 126 204 Q142 210 144 190"
            fill="#EBDAC0"
            opacity="0.7"
          />

          {/* Traditional marigold & bead necklace with brass bell */}
          <path
            d="M108 134 Q138 168 172 138"
            fill="none"
            stroke="#B96839"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {[116, 126, 136, 146, 156, 165].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={142 + Math.sin(((idx + 1) / 7) * Math.PI) * 14}
              r="3.2"
              fill={idx % 2 === 0 ? '#FFBD38' : '#D9822B'}
            />
          ))}
          <g className={animate ? 'surabhi-bell' : ''} style={{ transformOrigin: '140px 158px' }}>
            <path d="M134 160 Q140 156 146 160 L149 175 L131 175 Z" fill="url(#bellGold)" stroke="#9A6812" strokeWidth="1.2" />
            <circle cx="140" cy="177" r="2.8" fill="#7D520A" />
          </g>

          {/* Head group */}
          <g
            className={isListening ? 'surabhi-tilt-listen' : ''}
            style={{ transformOrigin: '132px 104px' }}
          >
            {/* Curved Gir horns */}
            <path
              d="M110 72 Q90 50 96 32 Q104 28 106 42 Q104 54 118 68 Z"
              fill="url(#girHorn)"
            />
            <path
              d="M154 72 Q178 52 174 32 Q166 28 164 42 Q165 54 150 68 Z"
              fill="url(#girHorn)"
            />

            {/* Long drooping Gir ears */}
            <g className={animate ? 'surabhi-ear-left' : ''} style={{ transformOrigin: '108px 86px' }}>
              <path
                d="M108 82 Q72 90 66 130 Q68 148 84 138 Q98 124 110 98 Z"
                fill="url(#girEar)"
                stroke="#A15A30"
                strokeWidth="1.4"
              />
              <path
                d="M100 94 Q80 104 78 126 Q86 122 98 106 Z"
                fill="#F2C8A5"
                opacity="0.7"
              />
            </g>
            <g className={animate ? 'surabhi-ear-right' : ''} style={{ transformOrigin: '158px 86px' }}>
              <path
                d="M158 82 Q196 90 202 130 Q198 148 182 138 Q170 124 156 98 Z"
                fill="url(#girEar)"
                stroke="#A15A30"
                strokeWidth="1.4"
              />
              <path
                d="M164 94 Q186 104 188 126 Q178 122 166 106 Z"
                fill="#F2C8A5"
                opacity="0.7"
              />
            </g>

            {/* Face / convex Gir forehead */}
            <path
              d="M106 82 Q108 58 134 56 Q160 58 162 84 Q166 112 152 138 Q144 150 132 150 Q120 150 112 138 Q100 112 106 82 Z"
              fill="url(#girBody)"
              stroke="#D6BC99"
              strokeWidth="1.8"
            />
            {/* Soft warm cheek blush */}
            <ellipse cx="114" cy="118" rx="9" ry="5" fill="#E39D7E" opacity="0.28" />
            <ellipse cx="152" cy="118" rx="9" ry="5" fill="#E39D7E" opacity="0.28" />

            {/* Delicate traditional orange vertical tilak */}
            <path d="M133.5 72 Q134 80 133.5 87" stroke="#D96A27" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="133.5" cy="67" r="2.2" fill="#D96A27" />

            {/* Expressive dark eyes with blink */}
            <g className={animate ? 'surabhi-blink' : ''} style={{ transformOrigin: '133px 99px' }}>
              <ellipse cx="118" cy="100" rx="5.5" ry={isConcerned ? 4.8 : 6} fill="#2A1D15" />
              <circle cx="116.5" cy="98" r="1.8" fill="#FFFFFF" />
              <ellipse cx="149" cy="100" rx="5.5" ry={isConcerned ? 4.8 : 6} fill="#2A1D15" />
              <circle cx="147.5" cy="98" r="1.8" fill="#FFFFFF" />
            </g>
            {/* Gentle eyebrows (concerned tilts gently inward) */}
            <path
              d={isConcerned ? 'M111 91 Q118 88 124 92' : 'M112 91 Q118 87 123 90'}
              fill="none"
              stroke="#8B6344"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d={isConcerned ? 'M156 91 Q149 88 143 92' : 'M155 91 Q149 87 144 90'}
              fill="none"
              stroke="#8B6344"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Soft dark muzzle & nostrils */}
            <ellipse cx="133" cy="133" rx="19" ry="13" fill="#B98A6B" />
            <ellipse cx="133" cy="131" rx="17" ry="10.5" fill="#DFC0A8" />
            <ellipse cx="125" cy="130" rx="3" ry="2.2" fill="#4A3224" />
            <ellipse cx="141" cy="130" rx="3" ry="2.2" fill="#4A3224" />
            {/* Smile / speaking mouth */}
            {isSpeaking ? (
              <ellipse cx="133" cy="138" rx="6" ry="3.2" fill="#7D4933" className={!reducedMotion ? 'animate-pulse' : ''} />
            ) : (
              <path
                d={isConcerned ? 'M126 139 Q133 136 140 139' : 'M125 137 Q133 143 141 137'}
                fill="none"
                stroke="#5A3927"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Subtle thinking sparkle dots */}
          {isThinking && (
            <g fill="#FFBD38">
              <circle cx="204" cy="64" r="4" className={!reducedMotion ? 'animate-bounce' : ''} />
              <circle cx="218" cy="54" r="5.5" className={!reducedMotion ? 'animate-bounce' : ''} style={{ animationDelay: '150ms' }} />
              <circle cx="234" cy="46" r="3.5" className={!reducedMotion ? 'animate-bounce' : ''} style={{ animationDelay: '300ms' }} />
            </g>
          )}
          {isWelcome && !isConcerned && (
            <g stroke="#FFBD38" strokeWidth="2.8" strokeLinecap="round">
              <line x1="205" y1="68" x2="215" y2="58" />
              <line x1="210" y1="78" x2="224" y2="73" />
              <line x1="196" y1="58" x2="199" y2="45" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  // Compact rounded avatar portrait (header & message bubbles)
  return (
    <div
      className={`relative rounded-full flex-shrink-0 overflow-hidden bg-gradient-to-b from-[#FFEFCC] to-[#F3DFB8] border-2 ${
        isListening
          ? 'border-[#FFBD38] ring-4 ring-[#FFBD38]/35'
          : isSpeaking
          ? 'border-[#244735] ring-4 ring-[#DCE8CF]'
          : isConcerned
          ? 'border-[#B96839] ring-2 ring-[#B96839]/30'
          : 'border-[#E6C993]'
      } shadow-sm ${dimClass} ${className}`}
    >
      <svg
        viewBox="85 26 96 112"
        className={`w-full h-full ${isSpeaking && !reducedMotion ? 'surabhi-breathe' : ''}`}
        role="img"
        aria-label="Surabhi avatar"
      >
        <defs>
          <linearGradient id={`avBody-${size}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF6" />
            <stop offset="100%" stopColor="#E9D5B6" />
          </linearGradient>
        </defs>
        {/* Horns */}
        <path d="M112 68 Q94 48 100 32 Q107 29 109 42 Q108 53 120 65 Z" fill="#5D4435" />
        <path d="M154 68 Q174 48 168 32 Q161 29 159 42 Q160 53 148 65 Z" fill="#5D4435" />
        {/* Ears */}
        <path d="M108 76 Q86 84 85 112 Q89 124 100 116 Q108 106 112 86 Z" fill="#C97F4B" />
        <path d="M158 76 Q180 84 181 112 Q177 124 166 116 Q158 106 154 86 Z" fill="#C97F4B" />
        {/* Head */}
        <path d="M107 76 Q108 54 133 52 Q158 54 159 76 Q162 104 150 124 Q142 134 133 134 Q124 134 116 124 Q104 104 107 76 Z" fill={`url(#avBody-${size})`} stroke="#D6BC99" strokeWidth="1.5" />
        {/* Tilak */}
        <path d="M133 66 L133 78" stroke="#D96A27" strokeWidth="3" strokeLinecap="round" />
        <circle cx="133" cy="62" r="2" fill="#D96A27" />
        {/* Eyes */}
        <g className={animate ? 'surabhi-blink' : ''} style={{ transformOrigin: '133px 90px' }}>
          <ellipse cx="119" cy="91" rx="5" ry="5.5" fill="#2A1D15" />
          <circle cx="117.5" cy="89" r="1.6" fill="#fff" />
          <ellipse cx="147" cy="91" rx="5" ry="5.5" fill="#2A1D15" />
          <circle cx="145.5" cy="89" r="1.6" fill="#fff" />
        </g>
        {/* Muzzle */}
        <ellipse cx="133" cy="119" rx="16" ry="11" fill="#DFC0A8" />
        <circle cx="126" cy="118" r="2.2" fill="#4A3224" />
        <circle cx="140" cy="118" r="2.2" fill="#4A3224" />
        {isSpeaking ? (
          <ellipse cx="133" cy="125" rx="5" ry="2.6" fill="#7D4933" />
        ) : (
          <path
            d={isConcerned ? 'M127 126 Q133 123 139 126' : 'M126 124 Q133 129 140 124'}
            fill="none"
            stroke="#5A3927"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}
