import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { SettingsCard } from '@/features/settings/components/SettingsCard';
import { accountApi } from './accountApi';
import { Field, SaveBar } from './shared';
import { inputCls } from './useLoad';

export function ClientSecuritySection() {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [state, setState] = useState({ saving: false, saved: false, error: '' });
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setState((s) => ({ ...s, saved: false, error: '' })); };

  const mismatch = form.confirm && form.next !== form.confirm;
  const ready = form.current && form.next.length >= 8 && form.next === form.confirm;

  const submit = async (e) => {
    e.preventDefault();
    setState({ saving: true, saved: false, error: '' });
    try {
      await accountApi.changePassword(form.current, form.next);
      setForm({ current: '', next: '', confirm: '' });
      setState({ saving: false, saved: true, error: '' });
    } catch (err) {
      setState({ saving: false, saved: false, error: err.message || 'Could not change your password.' });
    }
  };

  return (
    <form onSubmit={submit} className="animate-fade-in">
      <SettingsCard title="Change password" desc="Use at least 8 characters that you don't use anywhere else." Icon={Lock}>
        <div className="flex max-w-md flex-col gap-4">
          <Field label="Current password"><input type="password" autoComplete="current-password" className={inputCls} value={form.current} onChange={set('current')} /></Field>
          <Field label="New password"><input type="password" autoComplete="new-password" className={inputCls} value={form.next} onChange={set('next')} /></Field>
          <Field label="Confirm new password" hint={mismatch ? 'The passwords do not match.' : undefined}>
            <input type="password" autoComplete="new-password" className={inputCls} value={form.confirm} onChange={set('confirm')} />
          </Field>
          <SaveBar saving={state.saving} saved={state.saved} error={state.error} dirty={!!ready} label="Update password" />
        </div>
      </SettingsCard>
    </form>
  );
}
