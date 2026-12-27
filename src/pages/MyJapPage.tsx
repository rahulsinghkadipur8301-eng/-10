import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CloudOff,
  Download,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import {
  MALA_SIZE,
  computeManualJapTotal,
  formatIndianNumber,
  getDailySeries,
  getIstDateKey,
  getMantraBreakdown,
} from '../utils/japLogic';

export const MyJapPage: React.FC = () => {
  const {
    language,
    mantras,
    addCustomMantra,
    japLedger,
    japStats,
    recordManualEntry,
    editManualEntry,
    deleteJapEntry,
    dailySankalpMalas,
    setDailySankalpMalas,
  } = useApp();
  const copy = UI_COPY[language];

  const [mantraId, setMantraId] = useState(mantras[0]?.id || 'om-namah-shivaya');
  const [malasInput, setMalasInput] = useState('1');
  const [extraInput, setExtraInput] = useState('0');
  const [dateInput, setDateInput] = useState(getIstDateKey());
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [customName, setCustomName] = useState('');

  const dailySeries = useMemo(() => getDailySeries(japLedger, 7), [japLedger]);
  const maxDayJap = Math.max(108, ...dailySeries.map((d) => d.totalJap));

  const manualEvents = useMemo(
    () =>
      [...japLedger.events]
        .filter((e) => e.source === 'manual')
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [japLedger.events]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const malas = Number(malasInput || 0);
    const extraJap = Number(extraInput || 0);

    if (editingId) {
      const res = editManualEntry(editingId, {
        malas,
        extraJap,
        istDate: dateInput,
        note: noteInput,
      });
      if (res.error) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      setEditingId(null);
      setFeedback({ type: 'ok', text: 'मैनुअल प्रविष्टि अद्यतन कर दी गई।' });
    } else {
      const res = recordManualEntry({
        mantraId,
        malas,
        extraJap,
        istDate: dateInput,
        note: noteInput,
      });
      if (res.error) {
        setFeedback({ type: 'err', text: res.error });
        return;
      }
      const added = computeManualJapTotal(malas, extraJap);
      setFeedback({
        type: 'ok',
        text: `${formatIndianNumber(added)} जप (${malas} माला + ${extraJap} अतिरिक्त) सुरक्षित रूप से जोड़े गए।`,
      });
    }
    setMalasInput('1');
    setExtraInput('0');
    setNoteInput('');
  };

  const handleStartEdit = (evId: string) => {
    const ev = manualEvents.find((x) => x.eventId === evId);
    if (!ev) return;
    setEditingId(ev.eventId);
    setMantraId(ev.mantraId);
    setMalasInput(String(Math.floor(ev.deltaJap / MALA_SIZE)));
    setExtraInput(String(ev.deltaJap % MALA_SIZE));
    setDateInput(ev.istDate);
    setNoteInput(ev.note || '');
    setFeedback(null); // Clear any stale success toast immediately
  };

  const handleDelete = (evId: string) => {
    deleteJapEntry(evId);
    if (editingId === evId) setEditingId(null);
    setFeedback(null); // Critical fix: never keep stale success toast after deletion
  };

  const exportPersonalJson = () => {
    const blob = new Blob([JSON.stringify(japLedger, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dimple-ward10-my-jap-${getIstDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sankalpProgressPct = Math.min(
    100,
    Math.round((japStats.todayCompletedMalas / Math.max(1, dailySankalpMalas)) * 100)
  );

  return (
    <div className="min-h-screen-dvh bg-[#17120F] pb-safe-nav text-[#FFF2DC] animate-ds-fade">
      <header className="pt-safe sticky top-0 z-30 border-b border-[#DAB775]/25 bg-[#17120F]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link
            to="/shiv-charcha"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DAB775]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.back}</span>
          </Link>
          <h1 className="text-lg font-bold text-[#F4D898]">{copy.japNavMy}</h1>
          <button
            type="button"
            onClick={exportPersonalJson}
            className="inline-flex items-center gap-1 rounded-full border border-[#DAB775]/40 px-3 py-1 text-xs font-semibold text-[#F4D898]"
          >
            <Download className="h-3.5 w-3.5" />
            बैकअप
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        {/* Sync State Badge (honest!) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DAB775]/25 bg-[#221811] px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-[#F4D898]">
            {japStats.syncStatus === 'offline-saved' ? (
              <CloudOff className="h-4 w-4 text-amber-400" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            )}
            {copy.syncLabels[japStats.syncStatus]}
          </span>
          <span className="text-[#C8B296]">
            नियम: कुल पूर्ण मालाएँ = प्रत्येक मंत्र की पूर्ण मालाओं का योग
          </span>
        </div>

        {/* Summary KPI Grid */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: copy.todayJap, value: formatIndianNumber(japStats.todayJap), sub: `${japStats.todayCompletedMalas} माला` },
            { label: 'साप्ताहिक जप', value: formatIndianNumber(japStats.weekJap), sub: 'इस सप्ताह' },
            { label: copy.allMantrasTotalLabel, value: formatIndianNumber(japStats.totalJap), sub: `डिजिटल ${formatIndianNumber(japStats.digitalJap)} · मैनुअल ${formatIndianNumber(japStats.manualJap)}` },
            { label: copy.completedMalasLabel, value: formatIndianNumber(japStats.completedMalas), sub: 'मंत्रवार पूर्ण योग' },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-[#DAB775]/30 bg-[#231811] p-4"
            >
              <div className="text-[11px] font-medium text-[#DAB775]">{c.label}</div>
              <div className="mt-1 tabular-nums text-2xl font-extrabold text-[#FFF8E6]">
                {c.value}
              </div>
              <div className="mt-0.5 text-[10px] text-[#C8B296]">{c.sub}</div>
            </div>
          ))}
        </section>

        {/* Daily Sankalp Goal */}
        <section className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#F4D898]">दैनिक संकल्प लक्ष्य</h2>
              <p className="text-xs text-[#C8B296]">
                आज पूर्ण: {japStats.todayCompletedMalas} / {dailySankalpMalas} माला ({sankalpProgressPct}%)
              </p>
            </div>
            <div className="flex gap-1.5">
              {[1, 5, 11, 21].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setDailySankalpMalas(g)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    dailySankalpMalas === g
                      ? 'bg-[#F4D898] text-[#231606]'
                      : 'border border-[#DAB775]/30 bg-[#17120F] text-[#FFF2DC]'
                  }`}
                >
                  {g} माला
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#17120F]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B87943] via-[#F4D898] to-[#F2B749] transition-all"
              style={{ width: `${sankalpProgressPct}%` }}
            />
          </div>
        </section>

        {/* ALL 10 BUILT-IN + CUSTOM MANTRAS BREAKDOWN */}
        <section className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#F4D898]">
              मंत्रवार प्रगति ({mantras.length} मंत्र)
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customName.trim()) return;
                addCustomMantra(customName);
                setCustomName('');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="निजी मंत्र जोड़ें..."
                className="h-9 rounded-full border border-[#DAB775]/30 bg-[#17120F] px-3 text-xs text-[#FFF2DC]"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[#DAB775] px-3 text-xs font-bold text-[#221506]"
              >
                <Plus className="h-3.5 w-3.5" />
                जोड़ें
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {mantras.map((m) => {
              const bd = getMantraBreakdown(japStats, m.id);
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-[#DAB775]/20 bg-[#17120F] px-3.5 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-devotional text-sm font-bold text-[#F4D898]">
                      {m.name}
                    </div>
                    <div className="text-[11px] text-[#C8B296]">
                      शेष: {bd.remainingJap}/{MALA_SIZE} · डिजिटल {formatIndianNumber(bd.digitalJap)} · मैनुअल {formatIndianNumber(bd.manualJap)}
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="text-sm font-extrabold text-[#FFF8E6]">
                      {formatIndianNumber(bd.completedMalas)} माला
                    </div>
                    <div className="text-[11px] text-[#DAB775]">
                      {formatIndianNumber(bd.totalJap)} जप
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7-Day Visual Progress Bar Chart */}
        <section className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-5">
          <h2 className="mb-4 text-base font-bold text-[#F4D898]">पिछले 7 दिनों की साधना</h2>
          <div className="grid h-36 grid-cols-7 items-end gap-2">
            {dailySeries.map((day) => {
              const hPct = Math.max(4, Math.round((day.totalJap / maxDayJap) * 100));
              return (
                <div key={day.istDate} className="flex h-full flex-col items-center justify-end gap-1">
                  <span className="tabular-nums text-[10px] text-[#F4D898]">
                    {day.totalJap > 0 ? formatIndianNumber(day.totalJap) : ''}
                  </span>
                  <div className="flex w-full max-w-[34px] flex-1 items-end rounded-t-lg bg-[#17120F]">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#B87943] to-[#F4D898]"
                      style={{ height: day.totalJap > 0 ? `${hPct}%` : '4px' }}
                    />
                  </div>
                  <span className="text-[10px] text-[#C8B296]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Manual Entry Form (malas + extraJap 0..107!) */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-2xl border border-[#DAB775]/30 bg-[#221811] p-5"
          >
            <h2 className="text-base font-bold text-[#F4D898]">
              {editingId ? 'मैनुअल प्रविष्टि संपादित करें' : 'मैनुअल माला / जप दर्ज करें'}
            </h2>
            {feedback && (
              <div
                role="status"
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                  feedback.type === 'ok'
                    ? 'border border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
                    : 'border border-rose-500/40 bg-rose-950/60 text-rose-300'
                }`}
              >
                {feedback.text}
              </div>
            )}
            <label className="block text-xs">
              <span className="mb-1 block text-[#C8B296]">मंत्र</span>
              <select
                value={mantraId}
                disabled={Boolean(editingId)}
                onChange={(e) => setMantraId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#17120F] px-3 text-sm text-[#FFF8E6] disabled:opacity-60"
              >
                {mantras.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="mb-1 block text-[#C8B296]">पूर्ण मालाएँ (×108)</span>
                <input
                  type="number"
                  min={0}
                  max={1008}
                  value={malasInput}
                  onChange={(e) => setMalasInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#17120F] px-3 text-base font-bold text-[#FFF8E6]"
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block text-[#C8B296]">अतिरिक्त जप (0–107)</span>
                <input
                  type="number"
                  min={0}
                  max={107}
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#17120F] px-3 text-base font-bold text-[#FFF8E6]"
                />
              </label>
            </div>
            <div className="rounded-xl bg-[#17120F] px-3 py-2 text-center text-xs text-[#F4D898]">
              कुल जप ={' '}
              <strong className="tabular-nums">
                {formatIndianNumber(computeManualJapTotal(Number(malasInput), Number(extraInput)))}
              </strong>{' '}
              ({Number(malasInput || 0)} × 108 + {Number(extraInput || 0)})
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="mb-1 block text-[#C8B296]">तिथि</span>
                <input
                  type="date"
                  max={getIstDateKey()}
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#17120F] px-3 text-sm text-[#FFF8E6]"
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block text-[#C8B296]">टिप्पणी</span>
                <input
                  type="text"
                  maxLength={80}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="वैकल्पिक टिप्पणी"
                  className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#17120F] px-3 text-sm text-[#FFF8E6]"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="h-11 flex-1 rounded-full bg-[#F4D898] text-sm font-bold text-[#221506]"
              >
                {editingId ? 'परिवर्तन सहेजें' : 'दर्ज करें'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setFeedback(null);
                  }}
                  className="h-11 rounded-full border border-[#DAB775]/35 px-4 text-xs font-semibold text-[#FFF2DC]"
                >
                  रद्द
                </button>
              )}
            </div>
          </form>

          {/* Editable / Deletable Manual History */}
          <div className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-5">
            <h2 className="mb-3 text-base font-bold text-[#F4D898]">
              मैनुअल प्रविष्टि इतिहास ({manualEvents.length})
            </h2>
            {manualEvents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#C8B296]">
                अभी कोई मैनुअल प्रविष्टि दर्ज नहीं की गई है।
              </p>
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {manualEvents.map((ev) => {
                  const mName = mantras.find((m) => m.id === ev.mantraId)?.name ?? ev.mantraId;
                  const mPart = Math.floor(ev.deltaJap / MALA_SIZE);
                  const ePart = ev.deltaJap % MALA_SIZE;
                  return (
                    <div
                      key={ev.eventId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#DAB775]/20 bg-[#17120F] px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-bold text-[#F4D898]">{mName}</div>
                        <div className="text-[#C8B296]">
                          {ev.istDate} · {mPart} माला + {ePart} जप ={' '}
                          <strong className="text-[#FFF8E6]">{formatIndianNumber(ev.deltaJap)}</strong>
                        </div>
                        {ev.note && <div className="truncate text-[11px] text-[#C8B296]/75">{ev.note}</div>}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(ev.eventId)}
                          aria-label="संपादित करें"
                          className="rounded-lg p-1.5 text-[#F4D898] hover:bg-[#2E2118]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(ev.eventId)}
                          aria-label="हटाएँ"
                          className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
