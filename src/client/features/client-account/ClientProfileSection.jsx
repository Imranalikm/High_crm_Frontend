import React, { useMemo, useState } from 'react';
import { User, MapPin, Globe, Palette, Sun, Moon, Check } from 'lucide-react';
import { SettingsCard } from '@/features/settings/components/SettingsCard';
import { COUNTRIES } from '@/shared/config/constants/COUNTRIES';
import { useAdminUi } from '@/app/providers/AdminUiProvider';
import { THEME_PRESETS } from '@/shared/features/account-center/components/ProfileSection';
import { accountApi } from './accountApi';
import { LoadState, Field, SaveBar } from './shared';
import { useLoad, inputCls } from './useLoad';

const LANGUAGES = [
  ['en', 'English'], ['hi', 'हिन्दी'], ['ar', 'العربية'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'],
  ['pt', 'Português'], ['ru', 'Русский'], ['zh', '中文'], ['ur', 'اردو'], ['ml', 'മലയാളം'], ['ta', 'தமிழ்'],
];

function timezones() {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return ['UTC', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'America/New_York', 'Asia/Singapore'];
  }
}

function Appearance() {
  const { theme, setTheme, colorTheme, setColorTheme } = useAdminUi();
  return (
    <SettingsCard title="Appearance" desc="Applied instantly and remembered on this device." Icon={Palette}>
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          {[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              className={`flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border py-3 text-[12.5px] font-bold transition-all ${theme === id ? 'border-brand bg-brand/10 text-brand' : 'border-border/20 bg-surface text-text-muted hover:text-text'}`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEME_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setColorTheme(p.id)}
              className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-3 text-left transition-all ${colorTheme === p.id ? 'border-brand bg-brand/10' : 'border-border/20 bg-surface hover:border-border/40'}`}
            >
              <span className="flex gap-1">{p.swatches.map((c) => <span key={c} className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: c }} />)}</span>
              <span className="flex items-center gap-1 text-[11.5px] font-bold text-text">{p.name}{colorTheme === p.id && <Check size={10} strokeWidth={3} className="text-brand" />}</span>
            </button>
          ))}
        </div>
      </div>
    </SettingsCard>
  );
}

function ProfileForm({ data, onSaved }) {
  const base = { ...data.profile, timezone: data.settings.timezone, language: data.settings.language };
  const [form, setForm] = useState(base);
  const [state, setState] = useState({ saving: false, saved: false, error: '' });
  const zones = useMemo(() => timezones(), []);

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setState((s) => ({ ...s, saved: false })); };

  const dirty = Object.keys(form).some((k) => form[k] !== base[k]);

  const submit = async (e) => {
    e.preventDefault();
    setState({ saving: true, saved: false, error: '' });
    try {
      const saved = await accountApi.savePreferences({
        name: form.name, phone: form.phone, country: form.country, displayName: form.displayName,
        secondaryEmail: form.secondaryEmail, street: form.street, city: form.city, state: form.state, zipCode: form.zipCode,
        timezone: form.timezone, language: form.language,
      });
      onSaved(saved);
      setState({ saving: false, saved: true, error: '' });
    } catch (err) {
      setState({ saving: false, saved: false, error: err.message || 'Could not save your profile.' });
    }
  };

  return (
        <form onSubmit={submit} className="flex flex-col gap-5 animate-fade-in">
          <SettingsCard title="Personal information" desc="Your name and contact details." Icon={User}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Full name"><input className={inputCls} value={form.name} onChange={set('name')} required /></Field>
              <Field label="Display name" hint="Shown in greetings."><input className={inputCls} value={form.displayName} onChange={set('displayName')} /></Field>
              <Field label="Email" hint="Your sign-in email can't be changed here."><input className={inputCls} value={form.email} disabled /></Field>
              <Field label="Secondary email" hint="For account recovery."><input type="email" className={inputCls} value={form.secondaryEmail} onChange={set('secondaryEmail')} /></Field>
              <Field label="Phone"><input className={inputCls} value={form.phone} onChange={set('phone')} /></Field>
              <Field label="Country">
                <select className={inputCls} value={form.country} onChange={set('country')}>
                  <option value="">Select a country</option>
                  {COUNTRIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </Field>
            </div>
          </SettingsCard>

          <SettingsCard title="Address" desc="Your mailing address." Icon={MapPin}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2"><Field label="Street"><input className={inputCls} value={form.street} onChange={set('street')} /></Field></div>
              <Field label="City"><input className={inputCls} value={form.city} onChange={set('city')} /></Field>
              <Field label="State / region"><input className={inputCls} value={form.state} onChange={set('state')} /></Field>
              <Field label="Postal code"><input className={inputCls} value={form.zipCode} onChange={set('zipCode')} /></Field>
            </div>
            {data.kycAddress && (data.kycAddress.street || data.kycAddress.city) && (
              <p className="mt-4 rounded-[8px] border border-border/20 bg-bg/50 px-3 py-2 text-[11.5px] text-text-muted">
                Verified address on file (KYC): {[data.kycAddress.street, data.kycAddress.city, data.kycAddress.zipCode, data.kycAddress.country].filter(Boolean).join(', ')}
              </p>
            )}
          </SettingsCard>

          <SettingsCard title="Region & language" desc="Used for dates and messages." Icon={Globe}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Time zone">
                <select className={inputCls} value={form.timezone} onChange={set('timezone')}>
                  <option value="">Not set (browser default)</option>
                  {zones.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </Field>
              <Field label="Language">
                <select className={inputCls} value={form.language} onChange={set('language')}>
                  {LANGUAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </Field>
            </div>
          </SettingsCard>

          <SaveBar saving={state.saving} saved={state.saved && !dirty} error={state.error} dirty={dirty} />
          <Appearance />
        </form>
  );
}

export function ClientProfileSection() {
  const { data, loading, error, reload, setData } = useLoad(accountApi.preferences);
  return (
    <LoadState loading={loading} error={error} onRetry={reload}>
      {data && <ProfileForm data={data} onSaved={setData} />}
    </LoadState>
  );
}
