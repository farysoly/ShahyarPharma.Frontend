import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { usePermissions } from '@shahyar/gmp';
import { formatJalaliDate } from '@shahyar/lib';

import { useShellSession } from '../../app-shell';
import { INVENTORY_PERMISSIONS } from '../../inventory';
import { PLANNING_PERMISSIONS } from '../../planning';
import { PRODUCTION_PERMISSIONS } from '../../production';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../../quality-assurance';
import { QUALITY_CONTROL_PERMISSIONS } from '../../quality-control';

const SHORTCUTS = [
  { to: '/planning/mps', labelKey: 'dash.shortcut.mps', permission: PLANNING_PERMISSIONS.mpsView },
  { to: '/inventory/lots', labelKey: 'dash.shortcut.lots', permission: INVENTORY_PERMISSIONS.lotView },
  {
    to: '/quality-control/queue',
    labelKey: 'dash.shortcut.qc',
    permission: QUALITY_CONTROL_PERMISSIONS.sampleManage,
  },
  {
    to: '/production/batches',
    labelKey: 'dash.shortcut.batches',
    permission: PRODUCTION_PERMISSIONS.batchView,
  },
  {
    to: '/quality-assurance/deviations',
    labelKey: 'dash.shortcut.deviations',
    permission: QUALITY_ASSURANCE_PERMISSIONS.deviationView,
  },
] as const;

export function WelcomeCard() {
  const { t } = useTranslation();
  const session = useShellSession();
  const granted = usePermissions();
  const name = session.data?.user?.displayName ?? '';
  const today = formatJalaliDate(new Date().toISOString().slice(0, 10));
  const links = SHORTCUTS.filter((s) => granted.has(s.permission));
  return (
    <section className="overflow-hidden rounded-2xl p-5 text-white shadow-md sp-dash-hero">
      <div className="text-[11.5px] text-violet-100">{today}</div>
      <h1 className="mt-1 text-[22px] font-bold tracking-tight">
        {name === '' ? t('dash.welcomeGuest') : t('dash.welcome', { name })}
      </h1>
      <p className="mt-1 max-w-xl text-[13px] text-violet-100">{t('dash.subtitle')}</p>
      {links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {links.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              className="rounded-lg bg-white/15 px-3 py-1.5 text-[12px] font-medium hover:bg-white/25"
            >
              {t(s.labelKey)}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
