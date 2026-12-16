'use client';

import dynamic from 'next/dynamic';

const HeroScene = dynamic(() => import('@/components/hero-scene'), {
  ssr: false,
  loading: () => (
    <div className="hero-scene hero-scene-loading">
      <div className="loading-orb" />
    </div>
  ),
});

export default function HeroSceneLoader() {
  return <HeroScene />;
}
