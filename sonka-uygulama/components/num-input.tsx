"use client";
import { useEffect, useRef, useState } from "react";
import { formatNum, parseNum, readNumText, type NumKind } from "@/lib/numparse";

/**
 * [2026-12-29] Tek tutar / miktar kutusu. Tarayıcının diline bakmadan yazılanı lib/numparse kuralıyla okur
 * (1.500 = bin beş yüz, 1500,50 = bin beş yüz virgül elli) ve sunucuya düz sayı (1500.5) gönderir.
 * Anlaşılmayan yazımda kutu kırmızı olur, form gönderilmez, ne anlaşılmadığı yazar.
 * Telefonda sayı klavyesi açılır (inputMode="decimal").
 * value / onValue: denetimli kullanım; onValue'ya düz sayı yazısı ("1500.5", boş ya da hatalıysa "") gelir.
 */
type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> & {
  kind?: NumKind;
  value?: number | string | null;
  defaultValue?: number | string | null;
  onValue?: (canonical: string) => void;
  min?: number | string;
  max?: number | string;
};

/** Gelen ilk değer: düz sayı (1500.5, Prisma'dan "300.0000") ya da eski kutuların yazdığı "1500,00". */
const canon = (v: number | string | null | undefined, kind: NumKind = "price"): number | null => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (/^-?\d+(,\d+)?$/.test(v.trim())) return Number(v.trim().replace(",", ".")); // eski kutuların "1,125" yazımı
  const r = readNumText(v, "rate");
  return r.ok ? r.value : null;
};
const show = (v: number | string | null | undefined, kind: NumKind) => { const x = canon(v, kind); return x == null ? "" : formatNum(x, kind); };

export function NumInput({ kind = "money", value, defaultValue, onValue, min, max, name, form, disabled, required, onBlur, ...rest }: Props) {
  const controlled = value !== undefined;
  const [txt, setTxt] = useState(() => show(controlled ? value : defaultValue, kind));
  const ref = useRef<HTMLInputElement>(null);
  const sent = useRef<string | null>(null); // en son üst bileşene bildirilen değer
  const r = parseNum(txt, kind);
  const val = r.ok ? r.value : null;
  const lo = canon(min), hi = canon(max);
  let err = r.ok ? "" : r.error;
  if (!err && val != null && lo != null && val < lo) err = `En az ${formatNum(lo, kind)} olmalı`;
  if (!err && val != null && hi != null && val > hi) err = `En çok ${formatNum(hi, kind)} olabilir`;
  const out = err || val == null ? "" : String(val);

  // dışarıdan gelen değer değişirse (ürün seçilince fiyat gelmesi gibi) kutudaki yazıyı güncelle
  useEffect(() => {
    if (!controlled) return;
    const want = canon(value, kind);
    // yazarken üst bileşen bizim gönderdiğimizi geri verirse (ör. "1," yazarken 0) kutuya dokunma
    if (sent.current !== null) {
      const s = sent.current; sent.current = null;
      if (s === "" ? want === null || want === 0 : want === Number(s)) return;
    }
    if (want !== (r.ok ? r.value : null)) setTxt(show(value, kind));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  useEffect(() => { ref.current?.setCustomValidity(err); }, [err]);
  // form sıfırlanınca (kayıttan sonra) ilk değere dön
  useEffect(() => {
    const f = ref.current?.form; if (!f || controlled) return;
    const h = () => setTxt(show(defaultValue, kind));
    f.addEventListener("reset", h); return () => f.removeEventListener("reset", h);
  }, [controlled, defaultValue, kind]);

  return (
    <>
      <input
        {...rest}
        ref={ref}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        data-kind={kind}
        form={form}
        disabled={disabled}
        required={required}
        aria-invalid={err ? true : undefined}
        title={err || rest.title}
        value={txt}
        onChange={(e) => {
          const t = e.target.value; setTxt(t);
          if (onValue) { const p = parseNum(t, kind); const c = p.ok && p.value != null ? String(p.value) : ""; sent.current = c; onValue(c); }
        }}
        onBlur={(e) => {
          if (err) e.currentTarget.reportValidity();
          else if (val != null) setTxt(formatNum(val, kind));
          onBlur?.(e);
        }}
      />
      {name ? <input type="hidden" name={name} form={form} value={out} disabled={disabled} /> : null}
    </>
  );
}
