import React from 'react';
import type { AgendaKind } from '../../data/agenda';
import { useReleases } from '../../lib/releases';
import { ReleaseCard } from '../sections/ReleasesSection';

/** "O último dado", dentro do bloco de números do explicador. */
export const LatestRelease: React.FC<{ kind: AgendaKind }> = ({ kind }) => {
  const r = useReleases()[kind];
  if (r.status !== 'ok') return null;
  return (
    <div className="explainer-latest">
      <p className="explainer-chart-title">O último dado</p>
      <ReleaseCard release={r.data} hideLink headingLevel="h3" />
    </div>
  );
};
