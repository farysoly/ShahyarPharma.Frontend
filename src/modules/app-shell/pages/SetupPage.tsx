import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useNavigate } from '@tanstack/react-router';
import { useForm, type UseFormRegisterReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { problemMessage } from '@shahyar/api';
import { Alert, Button, Input, Label, Spinner } from '@shahyar/ui';

import { useCreateFirstAdmin, useSetupStatus } from '../api/setup';
import { BrandMark } from '../components/BrandMark';

const schema = z
  .object({
    userName: z.string().trim().min(1, 'error:validation.required'),
    displayName: z.string().trim().min(1, 'error:validation.required'),
    temporaryPassword: z.string().min(10, 'identity.profile.passwordHint'),
    confirmPassword: z.string().min(1, 'error:validation.required'),
  })
  .refine((v) => v.temporaryPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    error: 'setup.passwordMismatch',
  });

export function SetupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const status = useSetupStatus();
  const create = useCreateFirstAdmin();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { userName: '', displayName: '', temporaryPassword: '', confirmPassword: '' },
  });
  const { errors } = form.formState;
  if (status.isPending) return <Spinner className="p-8" label={t('app.loading')} />;
  if (status.isError)
    return (
      <Alert variant="destructive" className="m-8 w-auto">
        {problemMessage(status.error)}
      </Alert>
    );
  if (!status.data.needsSetup) return <Navigate to="/login" search={{}} />;
  const submit = form.handleSubmit((values) => {
    create.mutate(
      {
        userName: values.userName,
        displayName: values.displayName,
        temporaryPassword: values.temporaryPassword,
      },
      {
        onSuccess: () => {
          void navigate({ to: '/login', search: { reason: 'setup_done' } });
        },
      },
    );
  });
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background p-4">
      <div className="sp-ambient pointer-events-none absolute inset-x-0 top-0 h-96" />
      <div className="relative z-[1] w-full max-w-[400px]">
        <div className="mb-6 grid justify-items-center gap-2 text-center">
          <BrandMark size={88} />
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">{t('setup.title')}</h1>
          <p className="text-[13px] text-muted-foreground">{t('setup.intro')}</p>
        </div>
        <div className="sp-card rounded-xl p-5">
          <form className="grid gap-4 text-start" noValidate onSubmit={(e) => void submit(e)}>
            {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
            <Field
              id="setup-user"
              label={t('setup.userName')}
              dir="ltr"
              autoComplete="username"
              error={errors.userName?.message}
              register={form.register('userName')}
              t={t}
            />
            <Field
              id="setup-display"
              label={t('setup.displayName')}
              error={errors.displayName?.message}
              register={form.register('displayName')}
              t={t}
            />
            <Field
              id="setup-password"
              label={t('setup.password')}
              type="password"
              dir="ltr"
              autoComplete="new-password"
              error={errors.temporaryPassword?.message}
              register={form.register('temporaryPassword')}
              t={t}
            />
            <Field
              id="setup-confirm"
              label={t('setup.confirmPassword')}
              type="password"
              dir="ltr"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              register={form.register('confirmPassword')}
              t={t}
            />
            <p className="text-xs text-muted-foreground">{t('setup.passwordHint')}</p>
            <Button type="submit" className="sp-btn-primary h-10 w-full" disabled={create.isPending}>
              {t('setup.submit')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  register,
  t,
  type,
  dir,
  autoComplete,
}: {
  readonly id: string;
  readonly label: string;
  readonly error?: string | undefined;
  readonly register: UseFormRegisterReturn;
  readonly t: (key: string) => string;
  readonly type?: string;
  readonly dir?: string;
  readonly autoComplete?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        dir={dir}
        autoComplete={autoComplete}
        className="text-start"
        aria-invalid={error !== undefined}
        {...register}
      />
      {error !== undefined && <p className="text-xs text-destructive">{t(error)}</p>}
    </div>
  );
}
