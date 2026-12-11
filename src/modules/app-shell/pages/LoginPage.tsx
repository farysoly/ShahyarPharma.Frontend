import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { problemMessage } from '@shahyar/api';
import { Alert, Button, Input, Label, Spinner } from '@shahyar/ui';

import { useEndShellSession, useShellLogin } from '../api/session';
import { SESSION_ENDED_REASON } from '../sessionEndedReason';
import { useSetupStatus } from '../api/setup';
import { BrandMark } from '../components/BrandMark';

const schema = z.object({
  userName: z.string().trim().min(1, 'error:validation.required'),
  password: z.string().min(1, 'error:validation.required'),
});

function useReason(): string | undefined {
  const search: unknown = useSearch({ strict: false });
  if (typeof search !== 'object' || search === null || !('reason' in search)) return undefined;
  const reason: unknown = Reflect.get(search, 'reason');
  return typeof reason === 'string' ? reason : undefined;
}

function isSessionEndedReason(reason: string | undefined): boolean {
  return (
    reason === SESSION_ENDED_REASON ||
    reason === 'auth.session_expired' ||
    reason === 'auth.session_revoked' ||
    reason === 'auth.unauthenticated'
  );
}

function loginNotice(reason: string | undefined, t: (key: string) => string): string | null {
  if (reason === undefined) return null;
  if (reason === 'logged_out') return t('auth.loggedOut');
  if (reason === 'setup_done') return t('setup.done');
  if (isSessionEndedReason(reason)) return t('auth.sessionEnded');
  return t(`error:${reason}`);
}

/** Login chrome matching the design file: centered logo, title and form. Same session API as the platform page. */
export function LoginPage() {
  const { t } = useTranslation();
  const reason = useReason();
  const navigate = useNavigate();
  const endShellSession = useEndShellSession();
  const loginMutation = useShellLogin();
  const setup = useSetupStatus();
  const alreadyGone = reason === 'logged_out' || reason === 'setup_done' || isSessionEndedReason(reason);
  const [sessionClosed, setSessionClosed] = useState(alreadyGone);
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { userName: '', password: '' } });
  const { errors } = form.formState;

  useEffect(() => {
    if (alreadyGone) return;
    void endShellSession().finally(() => {
      setSessionClosed(true);
    });
  }, [alreadyGone, endShellSession]);

  if (setup.data?.needsSetup === true) return <Navigate to="/setup" />;
  if (!sessionClosed) return <Spinner className="p-8" label={t('app.loading')} />;
  const submit = form.handleSubmit((values) => {
    loginMutation.mutate(values, {
      onSuccess: (session) =>
        void navigate({ to: session.user?.mustChangePassword === true ? '/change-password' : '/' }),
      onError: () => {
        form.resetField('password');
      },
    });
  });
  const notice = loginNotice(reason, (key) => t(key));
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background p-4">
      <div className="sp-ambient pointer-events-none absolute inset-x-0 top-0 h-96" />
      <div className="relative z-[1] w-full max-w-[400px]">
        <div className="mb-6 grid justify-items-center gap-2 text-center">
          <BrandMark size={88} />
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">{t('app.title')}</h1>
          <p className="text-[13px] text-muted-foreground">{t('app.subtitle')}</p>
        </div>
        <div className="sp-card rounded-xl p-5">
          <p className="mb-4 text-center text-[13px] text-muted-foreground">{t('auth.login.title')}</p>
          <form className="grid gap-4 text-start" noValidate onSubmit={(e) => void submit(e)}>
            {notice !== null && <Alert variant="warning">{notice}</Alert>}
            {loginMutation.isError && (
              <Alert variant="destructive">{problemMessage(loginMutation.error)}</Alert>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="userName">{t('auth.login.userName')}</Label>
              <Input
                id="userName"
                autoComplete="username"
                dir="ltr"
                className="text-start"
                aria-invalid={errors.userName !== undefined}
                {...form.register('userName')}
              />
              {errors.userName?.message !== undefined && (
                <p className="text-xs text-destructive">{t(errors.userName.message)}</p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">{t('auth.login.password')}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                dir="ltr"
                className="text-start"
                aria-invalid={errors.password !== undefined}
                {...form.register('password')}
              />
              {errors.password?.message !== undefined && (
                <p className="text-xs text-destructive">{t(errors.password.message)}</p>
              )}
            </div>
            <Button type="submit" className="sp-btn-primary h-10 w-full" disabled={loginMutation.isPending}>
              {t('auth.login.submit')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
