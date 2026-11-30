import React from 'react';
import { BadgeType } from '../types';

export interface BadgeConfig {
  type: BadgeType;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  description: string;
}

export const BADGES: Record<BadgeType, BadgeConfig> = {
  verified: {
    type: 'verified',
    label: 'Verified',
    icon: '✓',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    description: 'Verified account'
  },
  top_contributor: {
    type: 'top_contributor',
    label: 'Top Contributor',
    icon: '⭐',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    description: 'Active community member'
  },
  trending_author: {
    type: 'trending_author',
    label: 'Trending Author',
    icon: '🔥',
    color: 'text-red-600',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    description: 'Author of trending articles'
  },
  early_adopter: {
    type: 'early_adopter',
    label: 'Early Adopter',
    icon: '🚀',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    description: 'Joined in the first year'
  },
  community_leader: {
    type: 'community_leader',
    label: 'Community Leader',
    icon: '👑',
    color: 'text-amber-600',
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    description: 'Recognized community leader'
  }
};

export const getUserBadges = (userId: string, userRole: string, articleCount: number, commentCount: number): BadgeType[] => {
  const badges: BadgeType[] = [];

  if (userRole === 'admin' || userRole === 'writer') {
    badges.push('verified');
  }

  if (articleCount >= 5) {
    badges.push('top_contributor');
  }

  if (articleCount >= 10 || commentCount >= 50) {
    badges.push('community_leader');
  }

  return badges;
};

export const Badge: React.FC<{ type: BadgeType; size?: 'sm' | 'md' }> = ({ type, size = 'sm' }) => {
  const badge = BADGES[type];
  if (!badge) return null;

  const sizeClasses = size === 'sm' ? 'text-xs px-1.5 py-0.5' : 'text-sm px-2 py-1';

  return (
    <span 
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${badge.bgColor} ${badge.color} ${sizeClasses}`}
      title={badge.description}
    >
      <span>{badge.icon}</span>
      <span>{badge.label}</span>
    </span>
  );
};
