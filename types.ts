import React from 'react';

export interface StorySectionProps {
  id: string;
  className?: string;
  children: React.ReactNode;
}

export interface ParallaxLayerProps {
  speed: number;
  image?: string;
  color?: string;
  zIndex: number;
  triggerId: string;
}