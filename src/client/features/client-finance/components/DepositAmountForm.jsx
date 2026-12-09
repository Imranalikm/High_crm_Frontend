import React, { useState } from 'react';
import { Info, ChevronRight, ArrowRightLeft, Check } from 'lucide-react';
import { usePlatformSettings } from '@/shared/features/settings/PlatformSettingsContext';
import { Mt5AccountSelector } from './Mt5AccountSelector';

const QUICK_AMOUNTS = { USD: ['100', '500', '1000', '5000'], INR: ['5000', '10000', '25000', '50000'] };
const SYMBOL = { USD: '$', INR: '₹' };
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function parseFeePercent(feeString) {
  if (!feeString) return 0;
  const match = feeString.match(/([\d.]+)%/);
  if (match) {
    return parseFloat(match[1]) / 100;
  }
  return 0;
}

/**
 * DepositAmountForm
 * Amount input + quick-pick chips + live fee preview + submit button.
 */
export function DepositAmountForm({
  method, amount, onChange, accountId, onAccountChange, mt5Accounts, onContinue,
  currency = 'USD', onCurrencyChange, inrAvailable = false, usdInrRate = 0, onRateLock,
}) {
  const { clientSettings } = usePlatformSettings();
  const { gateways } = clientSettings;

  const getGatewayConfig = (methodId) => {
    // USDT (crypto) deposits carry no processing fee, so it has no gateway entry here
    const gatewayMap = { card: 'stripe', online: 'stripe', bank: 'swift', upi: 'upi', skrill: 'skrill' };
    const gatewayId = gatewayMap[methodId];
    return gateways.find(g => g.id === gatewayId) || { fee: '0%' };
  };

  const g = getGatewayConfig(method);
  const feeRate = parseFeePercent(g.fee);
  
  const selectedAccount = mt5Accounts?.find(a => String(a.accountid) === String(accountId));
  // Only the first deposit on an account has a minimum (in USD); later deposits have none
  const minUsd = selectedAccount?.isFirstDeposit ? Number(selectedAccount.minFirstDeposit) || 0 : 0;

  const isInr = currency === 'INR' && inrAvailable;
  const sym = SYMBOL[isInr ? 'INR' : 'USD'];
  const num = parseFloat(amount) || 0;

  // INR → USD: "Convert to USD" freezes the rate the client saw, so a live rate tick cannot change the
  // numbers under them. Editing the INR amount asks to convert again; a moved rate offers "Update".
  const [converted, setConverted] = useState(null); // { num, rate }
  const isConverted = isInr && num > 0 && converted?.num === num;
  const rateUsed = isConverted ? converted.rate : usdInrRate;
  const rateMoved = isConverted && Math.abs(usdInrRate - converted.rate) > 0.00005 && usdInrRate > 0;
  const lockRate = () => { setConverted({ num, rate: usdInrRate }); onRateLock?.(usdInrRate); };
  const usdAmount = isInr ? (isConverted ? round2(num / rateUsed) : 0) : num;
  const previewUsd = isInr && num > 0 ? round2(num / usdInrRate) : 0;

  const fee       = usdAmount * feeRate;
  const netCredit = usdAmount - fee;
  const belowMin  = minUsd > 0 && (isInr ? previewUsd : num) < minUsd;
  const minInInr  = Math.ceil(minUsd * usdInrRate);
  const isValid   = num > 0 && !belowMin && !!accountId && (!isInr || isConverted);

  const methodLabels = { card: 'Checkout', online: 'Checkout', bank: 'Bank Details', crypto: 'Show QR Code', upi: 'Checkout', skrill: 'Skrill Login' };

  return (
    <div className="flex flex-col gap-5">
      {/* MT5 Account selection */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: 'color-mix(in srgb, var(--text-muted) 76%, transparent)' }}>
          Select MT5 Account
        </label>
        <Mt5AccountSelector 
          accounts={mt5Accounts}
          selectedId={accountId}
          onSelect={onAccountChange}
        />
      </div>

      {/* Currency (INR is offered for UPI and Indian bank transfers) */}
      {inrAvailable && (
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: 'color-mix(in srgb, var(--text-muted) 76%, transparent)' }}>
            Pay in
          </label>
          <div className="flex gap-2">
            {['USD', 'INR'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onCurrencyChange?.(c)}
                className="flex-1 h-10 rounded-[10px] text-[12.5px] font-bold cursor-pointer transition-all"
                style={{
                  background: currency === c ? 'color-mix(in srgb, var(--brand) 14%, transparent)' : 'var(--muted-surface)',
                  border: `1px solid ${currency === c ? 'color-mix(in srgb, var(--brand) 40%, transparent)' : 'transparent'}`,
                  color: currency === c ? 'var(--brand)' : 'color-mix(in srgb, var(--text-muted) 80%, transparent)',
                }}
              >
                {c === 'USD' ? '$ USD' : '₹ INR'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Amount input */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: 'color-mix(in srgb, var(--text-muted) 76%, transparent)' }}>
          {isInr ? 'Amount you are paying (INR)' : 'Deposit Amount (USD)'}
        </label>
        <div className="relative">
          <span
            className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-[22px]"
            style={{ color: 'color-mix(in srgb, var(--text-muted) 72%, transparent)' }}
          >
            {sym}
          </span>
          <input
            id="deposit-amount-input"
            type="number"
            value={amount}
            onChange={(e) => onChange(e.target.value)}
            placeholder="0.00"
            min="0"
            className="w-full h-16 pl-10 pr-5 rounded-[13px] font-mono font-black text-[24px] tracking-[-0.03em] outline-none transition-all duration-200"
            style={{
              background: 'var(--muted-surface)',
              border: `1.5px solid ${amount && belowMin ? 'color-mix(in srgb, var(--negative) 45%, transparent)' : 'color-mix(in srgb, var(--brand) 9%, transparent)'}`,
              color: 'var(--text)',
              caretColor: 'var(--brand)',
            }}
          />
        </div>

        {/* Validation message */}
        {amount && belowMin && (
          <p className="text-[11.5px] font-medium flex items-center gap-1.5" style={{ color: 'var(--negative)' }}>
            <Info size={12} strokeWidth={2} />
            Minimum first deposit is ${minUsd}{isInr ? ` (about ₹${minInInr.toLocaleString('en-IN')})` : ''}
          </p>
        )}
      </div>

      {/* Quick picks */}
      <div className="flex flex-wrap gap-2">
        {QUICK_AMOUNTS[isInr ? 'INR' : 'USD'].map((v) => (
          <button
            key={v}
            id={`deposit-quick-${v}`}
            onClick={() => onChange(v)}
            className="px-3.5 py-2 rounded-[9px] text-[12.5px] font-bold transition-all duration-150 cursor-pointer hover:scale-[1.03] active:scale-95"
            style={{
              background: amount === v
                ? 'color-mix(in srgb, var(--brand) 12%, transparent)'
                : 'var(--muted-surface)',
              border: `1px solid ${amount === v
                ? 'color-mix(in srgb, var(--brand) 30%, transparent)'
                : 'transparent'}`,
              color: amount === v ? 'var(--brand)' : 'color-mix(in srgb, var(--text-muted) 80%, transparent)',
            }}
          >
            {sym}{Number(v).toLocaleString('en-US')}
          </button>
        ))}
      </div>

      {/* INR → USD conversion */}
      {isInr && num > 0 && (
        <div
          className="rounded-[12px] p-4 flex flex-col gap-3"
          style={{ background: 'color-mix(in srgb, var(--brand) 5%, transparent)', border: '1px solid color-mix(in srgb, var(--brand) 12%, transparent)' }}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[12px]" style={{ color: 'color-mix(in srgb, var(--text-muted) 80%, transparent)' }}>
              {isConverted ? 'Locked rate' : <><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-positive" />Live rate</>}
            </span>
            <span className="font-mono text-[12.5px] font-semibold text-text">1 USD = ₹{Number(rateUsed).toLocaleString('en-IN', { maximumFractionDigits: 4 })}</span>
          </div>
          {rateMoved && (
            <div className="flex items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-[11.5px]" style={{ background: 'color-mix(in srgb, var(--warning) 10%, transparent)', color: 'var(--warning)' }}>
              <span>Rate is now ₹{Number(usdInrRate).toLocaleString('en-IN', { maximumFractionDigits: 4 })}.</span>
              <button type="button" onClick={lockRate} className="shrink-0 cursor-pointer font-bold underline">Update</button>
            </div>
          )}
          {isConverted ? (
            <div className="flex items-center justify-between">
              <span className="text-[12px] flex items-center gap-1.5" style={{ color: 'var(--positive)' }}><Check size={13} strokeWidth={3} /> Converted</span>
              <span className="font-mono text-[15px] font-black" style={{ color: 'var(--positive)' }}>${usdAmount.toFixed(2)} USD</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={lockRate}
              className="h-10 rounded-[10px] font-bold text-[12.5px] cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
              style={{ background: 'var(--brand)', color: 'var(--text-on-accent)' }}
            >
              <ArrowRightLeft size={14} strokeWidth={2.5} />
              Convert ₹{num.toLocaleString('en-IN')} to USD
            </button>
          )}
          <p className="text-[11px]" style={{ color: 'color-mix(in srgb, var(--text-muted) 76%, transparent)' }}>
            The final rate is fixed when you submit and shown in your transaction. The USD amount is what is credited to your MT5 account after approval.
          </p>
        </div>
      )}

      {/* Fee preview */}
      {usdAmount > 0 && (
        <div
          className="rounded-[12px] p-4 flex flex-col gap-2 animate-in fade-in duration-200"
          style={{ background: 'color-mix(in srgb, var(--brand) 5%, transparent)', border: '1px solid color-mix(in srgb, var(--brand) 12%, transparent)' }}
        >
          <p className="text-[10px] font-black uppercase tracking-[0.14em]" style={{ color: 'color-mix(in srgb, var(--text-muted) 76%, transparent)' }}>
            Fee Breakdown
          </p>
          {[
            { label: isInr ? 'USD Amount' : 'You Pay',    value: `$${usdAmount.toFixed(2)}`,        color: 'var(--text)' },
            { label: `Processing Fee (${(feeRate * 100).toFixed(1)}%)`, value: fee > 0 ? `-$${fee.toFixed(2)}` : 'Free', color: fee > 0 ? 'var(--negative)' : 'var(--positive)' },
            { label: 'Net Credit', value: `$${netCredit.toFixed(2)}`,  color: 'var(--positive)', bold: true },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between">
              <span className="text-[12px]" style={{ color: 'color-mix(in srgb, var(--text-muted) 80%, transparent)' }}>{row.label}</span>
              <span
                className={`font-mono text-[13px] ${row.bold ? 'font-black' : 'font-semibold'}`}
                style={{ color: row.color }}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Info note */}
      <div
        className="flex items-start gap-2.5 p-3.5 rounded-[10px] text-[12px]"
        style={{ background: 'color-mix(in srgb, var(--brand) 5%, transparent)', color: 'color-mix(in srgb, var(--text-muted) 86%, transparent)' }}
      >
        <Info size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--brand)' }} strokeWidth={2} />
        <span>
          {minUsd > 0
            ? <>The minimum first deposit for this account is <strong style={{ color: 'var(--text)' }}>${minUsd}</strong>. </>
            : <>There is no minimum for this deposit. </>}
          Your balance is updated once the payment is reviewed and approved.
        </span>
      </div>

      {/* Continue button */}
      <button
        id="deposit-continue-btn"
        disabled={!isValid}
        onClick={onContinue}
        className="w-full h-13 rounded-[13px] font-bold text-[14.5px] tracking-[-0.02em] transition-all duration-200 cursor-pointer active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        style={{
          background: 'var(--brand)',
          color: 'var(--text-on-accent)',
          boxShadow: isValid ? '0 4px 16px color-mix(in srgb, var(--brand) 35%, transparent)' : 'none',
          height: '52px',
        }}
      >
        <ChevronRight size={17} strokeWidth={2.5} />
        Continue to {methodLabels[method] ?? 'Next Step'}
      </button>
    </div>
  );
}
