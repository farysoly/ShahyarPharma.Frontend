import { Link } from '@tanstack/react-router';
import { DropdownMenu } from 'radix-ui';
import { useTranslation } from 'react-i18next';

import { NavIcon } from './icons';

const itemClass =
  'flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-white/10';

interface UserMenuProps {
  readonly displayName: string;
  readonly onLogout: () => void;
  readonly busy: boolean;
}

/** User chip on the dark header (theme lives on the header itself, as in the design file). */
export function UserMenu({ displayName, onLogout, busy }: UserMenuProps) {
  const { t } = useTranslation();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1E1A3D] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-100 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
        <NavIcon name="user" width={14} height={14} className="hidden text-violet-300 xl:block" />
        <span className="hidden max-w-40 truncate sm:inline">{displayName}</span>
        <NavIcon name="user" width={14} height={14} className="xl:hidden" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-44 rounded-xl border border-white/12 bg-[#16132B] p-1 text-slate-100 shadow-2xl"
        >
          <DropdownMenu.Item asChild>
            <Link to="/profile" className={itemClass}>
              <NavIcon name="user" />
              {t('nav.profile')}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={itemClass} disabled={busy} onSelect={onLogout}>
            <NavIcon name="logout" />
            {t('auth.logout')}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
