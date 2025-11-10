"use client";

import React, { useEffect, useMemo, useState } from 'react';

type ChannelProfile = {
  channelName: string;
  niche: string;
  audience: string;
  tone: string;
  cadence: string;
};

type Idea = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  thumbnailPrompt: string;
  outline: string[];
};

type ScheduleItem = {
  date: string; // YYYY-MM-DD
  ideaId: string;
};

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}

function generateIdeas(seed: string, profile: ChannelProfile, count = 8): Idea[] {
  const hooks = [
    "I tried this so you don't have to",
    "The underrated way to get results",
    "I made these mistakes ? avoid them",
    "From beginner to pro in 7 days",
    "The step-by-step blueprint that actually works",
    "X vs Y: which one wins?",
    "I copied the top creator for 30 days",
    "Do this before you start"
  ];
  const formats = [
    "tutorial",
    "case study",
    "challenge",
    "myth-busting",
    "tool roundup",
    "tear-down",
    "checklist",
    "transformation"
  ];
  const valueProps = [
    "save time",
    "grow faster",
    "spend less",
    "avoid burnout",
    "stay consistent",
    "boost quality",
    "beat the algorithm",
    "get first 1000 subscribers"
  ];

  const base = seed.trim() || profile.niche || "content";

  const ideas: Idea[] = Array.from({ length: count }).map((_, i) => {
    const hook = hooks[(i * 3 + base.length) % hooks.length];
    const format = formats[(i * 5 + base.length) % formats.length];
    const value = valueProps[(i * 7 + base.length) % valueProps.length];

    const title = `${hook}: ${capitalize(base)} ${capitalize(format)}`;
    const description = `In this ${format}, ${profile.channelName || 'I'} show you how to ${value} with ${base}. Tailored for ${profile.audience || 'ambitious learners'} in a ${profile.tone || 'practical'} tone.`;
    const tags = unique([base, format, value, profile.niche, profile.tone].filter(Boolean))
      .slice(0, 8)
      .map((t) => toTag(t!));
    const outline = buildOutline(base, format, value);
    const thumbnailPrompt = `High-contrast thumbnail: ${capitalize(base)} ${capitalize(format)} ? focus on ${value}. Bold text, expressive face, clean background, on-brand colors.`;

    return {
      id: `${Date.now()}-${i}`,
      title,
      description,
      tags,
      thumbnailPrompt,
      outline,
    };
  });

  return ideas;
}

function buildOutline(topic: string, format: string, value: string): string[] {
  return [
    `Hook: ${capitalize(value)} with ${topic}`,
    `Context: who this is for and expected outcome`,
    `Step-by-step ${format} walkthrough`,
    `Common mistakes and fixes`,
    `Templates/tools to speed up`,
    `Recap with 1 actionable next step`,
    `CTA: like, comment your question, and subscribe`
  ];
}

function toTag(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 24);
}

function unique(arr: (string | undefined)[]) {
  const set = new Set(arr.filter(Boolean));
  return Array.from(set) as string[];
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function nextNDates(days: number, startingDate = new Date()): string[] {
  const out: string[] = [];
  const d = new Date(startingDate);
  for (let i = 0; i < days; i += 1) {
    const nd = new Date(d);
    nd.setDate(d.getDate() + i);
    out.push(nd.toISOString().slice(0, 10));
  }
  return out;
}

export default function Page() {
  const [profile, setProfile] = useLocalStorage<ChannelProfile>('ytp:profile', {
    channelName: '',
    niche: '',
    audience: '',
    tone: 'practical',
    cadence: 'Weekly',
  });

  const [seed, setSeed] = useLocalStorage<string>('ytp:seed', '');
  const [ideas, setIdeas] = useLocalStorage<Idea[]>('ytp:ideas', []);
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('ytp:schedule', []);

  const generated = useMemo(() => generateIdeas(seed, profile, 9), [seed, profile]);

  function addIdea(idea: Idea) {
    setIdeas((prev) => [idea, ...prev]);
  }

  function scheduleIdea(ideaId: string, date: string) {
    setSchedule((prev) => [{ ideaId, date }, ...prev.filter((s) => !(s.date === date && s.ideaId === ideaId))]);
  }

  function scheduledDateFor(ideaId: string) {
    return schedule.find((s) => s.ideaId === ideaId)?.date;
  }

  return (
    <main className="space-y-8">
      <section className="card">
        <div className="card-header">Channel Profile</div>
        <div className="card-body grid gap-4 sm:grid-cols-2">
          <LabeledInput label="Channel name" value={profile.channelName} onChange={(v) => setProfile({ ...profile, channelName: v })} />
          <LabeledInput label="Niche / topic" value={profile.niche} onChange={(v) => setProfile({ ...profile, niche: v })} />
          <LabeledInput label="Audience" placeholder="e.g., Beginners, busy professionals" value={profile.audience} onChange={(v) => setProfile({ ...profile, audience: v })} />
          <LabeledInput label="Tone" placeholder="e.g., practical, entertaining, deep-dive" value={profile.tone} onChange={(v) => setProfile({ ...profile, tone: v })} />
          <LabeledInput label="Cadence" placeholder="e.g., Weekly, 2x/week" value={profile.cadence} onChange={(v) => setProfile({ ...profile, cadence: v })} />
        </div>
      </section>

      <section className="card">
        <div className="card-header">Idea Generator</div>
        <div className="card-body space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <LabeledInput label="Topic seed" placeholder="e.g., Notion productivity, coding interviews" value={seed} onChange={setSeed} />
            </div>
            <div className="flex items-end">
              <button className="btn btn-primary w-full" onClick={() => setIdeas(generated)}>Save all to ideas</button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {generated.map((idea) => (
              <div key={idea.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="mb-1 text-sm font-semibold">{idea.title}</h3>
                <p className="mb-3 text-xs text-slate-600">{idea.description}</p>
                <div className="mb-3 flex flex-wrap gap-2 text-[11px]">
                  {idea.tags.map((t) => (
                    <span key={t} className="rounded bg-slate-100 px-2 py-1 text-slate-700">#{t}</span>
                  ))}
                </div>
                <Details name="Outline">
                  <ol className="ml-5 list-decimal space-y-1 text-sm">
                    {idea.outline.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ol>
                </Details>
                <Details name="Thumbnail prompt">
                  <p className="text-sm">{idea.thumbnailPrompt}</p>
                </Details>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button className="btn btn-secondary" onClick={() => addIdea(idea)}>Save</button>
                  <button className="btn btn-primary" onClick={() => scheduleIdea(idea.id, nextNDates(28)[0])}>Quick schedule</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-header">Saved Ideas</div>
        <div className="card-body">
          {ideas.length === 0 ? (
            <p className="text-sm text-slate-600">No saved ideas yet. Generate some above.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {ideas.map((idea) => (
                <SavedIdeaCard
                  key={idea.id}
                  idea={idea}
                  scheduledDate={scheduledDateFor(idea.id)}
                  onSchedule={(date) => scheduleIdea(idea.id, date)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <div className="card-header">4-Week Schedule</div>
        <div className="card-body">
          <Calendar schedule={schedule} ideas={ideas} onPick={(date, ideaId) => scheduleIdea(ideaId, date)} />
        </div>
      </section>
    </main>
  );
}

function LabeledInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Details({ name, children }: { name: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button className="text-xs text-brand-700 underline" onClick={() => setOpen((v) => !v)}>
        {open ? 'Hide' : 'Show'} {name}
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
}

function SavedIdeaCard({ idea, onSchedule, scheduledDate }: { idea: Idea; onSchedule: (date: string) => void; scheduledDate?: string }) {
  const [date, setDate] = useState<string>(scheduledDate || new Date().toISOString().slice(0, 10));
  useEffect(() => {
    if (scheduledDate) setDate(scheduledDate);
  }, [scheduledDate]);
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-1 text-sm font-semibold">{idea.title}</h3>
      <p className="mb-3 text-xs text-slate-600">{idea.description}</p>
      <div className="mb-3 flex flex-wrap gap-2 text-[11px]">
        {idea.tags.map((t) => (
          <span key={t} className="rounded bg-slate-100 px-2 py-1 text-slate-700">#{t}</span>
        ))}
      </div>

      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="label">Schedule date</span>
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <div className="flex items-end">
          <button className="btn btn-primary w-full" onClick={() => onSchedule(date)}>Schedule</button>
        </div>
      </div>

      <Details name="Script outline">
        <ol className="ml-5 list-decimal space-y-1 text-sm">
          {idea.outline.map((o, i) => (
            <li key={i}>{o}</li>
          ))}
        </ol>
      </Details>
      <Details name="Thumbnail prompt">
        <p className="text-sm">{idea.thumbnailPrompt}</p>
      </Details>
    </div>
  );
}

function Calendar({ schedule, ideas, onPick }: { schedule: ScheduleItem[]; ideas: Idea[]; onPick: (date: string, ideaId: string) => void }) {
  const days = nextNDates(28);
  const byDate = new Map<string, Idea | undefined>();
  for (const s of schedule) {
    const idea = ideas.find((i) => i.id === s.ideaId);
    if (idea) byDate.set(s.date, idea);
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {days.map((d) => {
        const assigned = byDate.get(d);
        return (
          <div key={d} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 text-xs font-semibold text-slate-700">{d}</div>
            {assigned ? (
              <div>
                <div className="mb-2 text-sm font-medium">{assigned.title}</div>
                <div className="text-[11px] text-slate-600">Tags: {assigned.tags.slice(0, 3).map((t) => `#${t}`).join(' ')}</div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">No video scheduled</div>
            )}
            {!assigned && ideas.length > 0 && (
              <select
                className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm"
                onChange={(e) => onPick(d, e.target.value)}
                defaultValue=""
              >
                <option value="" disabled>
                  Pick idea...
                </option>
                {ideas.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title.slice(0, 42)}
                  </option>
                ))}
              </select>
            )}
          </div>
        );
      })}
    </div>
  );
}
