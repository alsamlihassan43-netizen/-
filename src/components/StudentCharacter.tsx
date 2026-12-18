import React from 'react';
import { RewardItem, StudentAvatarId } from '../types/game';

interface StudentAvatarSvgProps {
  avatarId: StudentAvatarId;
  className?: string;
}

export const StudentAvatarSvg: React.FC<StudentAvatarSvgProps> = ({
  avatarId,
  className = 'w-14 h-14',
}) => {
  if (avatarId === 'faris') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ECFDF5" stroke="#047857" strokeWidth="2" />
        <path d="M18 72c3-14 12-20 22-20s19 6 22 20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <path d="M35 52v10M45 52v10" stroke="#CBD5E1" strokeWidth="1.5" />
        <circle cx="40" cy="36" r="14" fill="#F1C27D" stroke="#1E293B" strokeWidth="2" />
        <path d="M24 27c2-11 30-11 32 0l3 14c-4-4-8-9-19-9s-15 5-19 9l3-14z" fill="#DC2626" stroke="#1E293B" strokeWidth="1.8" />
        <path d="M26 23h28" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="35" cy="36" r="2" fill="#1E293B" />
        <circle cx="45" cy="36" r="2" fill="#1E293B" />
        <path d="M35 42c2 3 8 3 10 0" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatarId === 'reem') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <path d="M18 72c3-14 12-20 22-20s19 6 22 20" fill="#0F766E" stroke="#1E293B" strokeWidth="2" />
        <circle cx="40" cy="37" r="14" fill="#F1C27D" stroke="#1E293B" strokeWidth="2" />
        <path d="M24 38c0-13 7-20 16-20s16 7 16 20c0 6-3 12-6 15H30c-3-3-6-9-6-15z" fill="#14B8A6" stroke="#1E293B" strokeWidth="1.8" opacity="0.28" />
        <path d="M26 34c2-11 26-11 28 0" fill="none" stroke="#0F766E" strokeWidth="6" strokeLinecap="round" />
        <circle cx="35" cy="37" r="2" fill="#1E293B" />
        <circle cx="45" cy="37" r="2" fill="#1E293B" />
        <path d="M35 43c2.5 3 7.5 3 10 0" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatarId === 'nawaf') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
        <path d="M18 72c3-14 12-20 22-20s19 6 22 20" fill="#1D4ED8" stroke="#1E293B" strokeWidth="2" />
        <circle cx="40" cy="37" r="14" fill="#E0AC69" stroke="#1E293B" strokeWidth="2" />
        <path d="M26 33c1-9 9-14 14-14s13 5 14 14c-4-4-9-5-14-5s-10 1-14 5z" fill="#1E293B" />
        <circle cx="34.5" cy="37" r="4.5" fill="none" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="45.5" cy="37" r="4.5" fill="none" stroke="#1E293B" strokeWidth="1.8" />
        <path d="M39 37h2" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="34.5" cy="37" r="1.5" fill="#1E293B" />
        <circle cx="45.5" cy="37" r="1.5" fill="#1E293B" />
        <path d="M35 44c2.5 2.5 7.5 2.5 10 0" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="38" fill="#EEF2FF" stroke="#4338CA" strokeWidth="2" />
      <path d="M18 72c3-14 12-20 22-20s19 6 22 20" fill="#4338CA" stroke="#1E293B" strokeWidth="2" />
      <circle cx="40" cy="37" r="14" fill="#F1C27D" stroke="#1E293B" strokeWidth="2" />
      <path d="M24 36c0-12 7-18 16-18s16 6 16 18" fill="#312E81" stroke="#1E293B" strokeWidth="1.8" />
      <circle cx="35" cy="37" r="2" fill="#1E293B" />
      <circle cx="45" cy="37" r="2" fill="#1E293B" />
      <path d="M35 43c2.5 3 7.5 3 10 0" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="52" cy="24" r="4" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.5" />
    </svg>
  );
};

interface RewardIconSvgProps {
  iconKey: RewardItem['iconKey'];
  unlocked: boolean;
  className?: string;
}

export const RewardIconSvg: React.FC<RewardIconSvgProps> = ({
  iconKey,
  unlocked,
  className = 'w-14 h-14',
}) => {
  const opacity = unlocked ? 1 : 0.35;

  return (
    <svg viewBox="0 0 64 64" className={className} style={{ opacity }} aria-hidden="true">
      {iconKey === 'crown' && (
        <g>
          <path d="M10 46L6 20l14 10 12-16 12 16 14-10-4 26H10z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="10" y="46" width="44" height="7" rx="2" fill="#D97706" stroke="#92400E" strokeWidth="2" />
          <circle cx="32" cy="34" r="3" fill="#047857" />
        </g>
      )}
      {iconKey === 'trophy' && (
        <g>
          <path d="M20 14h24v16c0 8-5 14-12 14s-12-6-12-14V14z" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
          <path d="M20 18h-7c0 8 3 12 7 12M44 18h7c0 8-3 12-7 12" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 44v8M22 52h20" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {iconKey === 'medal' && (
        <g>
          <path d="M22 8l10 16L42 8" fill="none" stroke="#047857" strokeWidth="4" />
          <circle cx="32" cy="38" r="16" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
          <path d="M32 28l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6z" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.5" />
        </g>
      )}
      {iconKey === 'abacus' && (
        <g>
          <rect x="10" y="14" width="44" height="36" rx="4" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.5" />
          <line x1="12" y1="24" x2="52" y2="24" stroke="#78350F" strokeWidth="2" />
          <line x1="12" y1="34" x2="52" y2="34" stroke="#78350F" strokeWidth="2" />
          <line x1="12" y1="42" x2="52" y2="42" stroke="#78350F" strokeWidth="2" />
          <circle cx="22" cy="24" r="3.5" fill="#047857" />
          <circle cx="31" cy="24" r="3.5" fill="#047857" />
          <circle cx="40" cy="34" r="3.5" fill="#DC2626" />
          <circle cx="26" cy="42" r="3.5" fill="#2563EB" />
        </g>
      )}
      {iconKey === 'glasses' && (
        <g>
          <circle cx="20" cy="34" r="10" fill="#DBEAFE" stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="44" cy="34" r="10" fill="#DBEAFE" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M30 34h4M10 32l-4-6M54 32l4-6" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
      {iconKey === 'compass' && (
        <g>
          <circle cx="32" cy="14" r="4" fill="#1D4ED8" stroke="#1E293B" strokeWidth="2" />
          <path d="M32 18L18 52M32 18L46 52" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 38h20" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {iconKey === 'book' && (
        <g>
          <path d="M10 16h20c2 0 2 2 2 2s0-2 2-2h20v32H34c-2 0-2 2-2 2s0-2-2-2H10V16z" fill="#ECFDF5" stroke="#047857" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="32" y1="18" x2="32" y2="50" stroke="#047857" strokeWidth="2" />
          <line x1="16" y1="26" x2="26" y2="26" stroke="#047857" strokeWidth="2" strokeLinecap="round" />
          <line x1="38" y1="26" x2="48" y2="26" stroke="#047857" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {iconKey === 'rocket' && (
        <g>
          <path d="M32 8c9 8 12 20 10 32H22c-2-12 1-24 10-32z" fill="#E0E7FF" stroke="#4338CA" strokeWidth="2.5" />
          <circle cx="32" cy="26" r="4.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.5" />
          <path d="M22 34l-7 8h7M42 34l7 8h-7" fill="#DC2626" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 42l4 10 4-10" fill="#F59E0B" />
        </g>
      )}
    </svg>
  );
};
