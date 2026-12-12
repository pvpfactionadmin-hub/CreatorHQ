import React, { useMemo, useState } from "react";
import { EVENT_CATEGORIES } from "../data/defaultData";
import { useWorkspace } from "../context/WorkspaceContext";

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function CalendarWidget({ widget }) {
  const { currentWorkspace, updateCurrentWorkspace, accent } = useWorkspace();

  const events = currentWorkspace?.events || [];
  const team = currentWorkspace?.team || [];

  const assigneeOptions = useMemo(() => {
    const names = team.map((m) => m.name).filter(Boolean);
    return names.includes("Moi") ? names : ["Moi", ...names, "Équipe"];
  }, [team]);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(new Date())
  );
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(
    EVENT_CATEGORIES[0]?.id || "tournage"
  );
  const [assignee, setAssignee] = useState("Moi");

  const todayKey = toDateKey(new Date());

  const categoryMap = useMemo(() => {
    const map = {};
    for (const cat of EVENT_CATEGORIES) {
      map[cat.id] = cat;
    }
    return map;
  }, []);

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const ev of events) {
      if (!ev?.date) continue;
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startWeekday = (firstDayOfMonth.getDay() + 6) % 7;
    const totalDays = lastDayOfMonth.getDate();

    const days = [];

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({ date, key: toDateKey(date), inMonth: false });
    }

    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      days.push({ date, key: toDateKey(date), inMonth: true });
    }

    while (days.length % 7 !== 0) {
      const nextIndex = days.length - (startWeekday + totalDays) + 1;
      const date = new Date(year, month + 1, nextIndex);
      days.push({ date, key: toDateKey(date), inMonth: false });
    }

    return days;
  }, [currentMonth]);

  const monthLabel = useMemo(() => {
    return currentMonth.toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
    });
  }, [currentMonth]);

  const selectedEvents = eventsByDate[selectedDateKey] || [];

  const handlePrevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateKey(toDateKey(now));
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const newEvent = {
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDateKey,
      title: cleanTitle,
      category,
      assignee,
    };

    updateCurrentWorkspace((prev) => ({
      ...prev,
      events: [...(prev.events || []), newEvent],
    }));

    setTitle("");
  };

  const handleDeleteEvent = (eventId) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      events: (prev.events || []).filter((ev) => ev.id !== eventId),
    }));
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 text-zinc-100">
      {/* En-tête du widget */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">
            {widget?.title || "Planning & Sorties"}
          </h3>
          <p className="text-xs capitalize text-zinc-400">{monthLabel}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToday}
            className="rounded-lg border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
          >
            Aujourd'hui
          </button>
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Mois précédent"
            className="rounded-lg border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Mois suivant"
            className="rounded-lg border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
          >
            ›
          </button>
        </div>
      </div>

      {/* Légende des catégories */}
      <div className="mb-3 flex flex-wrap gap-2">
        {EVENT_CATEGORIES.map((cat) => (
          <span
            key={cat.id}
            className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400"
          >
            <span className={`h-2 w-2 rounded-full ${cat.color}`} />
            {cat.label}
          </span>
        ))}
      </div>

      {/* Jours de la semaine */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Grille des jours */}
      <div className="mt-1 grid grid-cols-7 gap-1">
        {calendarDays.map(({ date, key, inMonth }) => {
          const dayEvents = eventsByDate[key] || [];
          const isSelected = key === selectedDateKey;
          const isToday = key === todayKey;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedDateKey(key)}
              className={`flex min-h-[58px] flex-col justify-between rounded-xl border p-1.5 text-left transition ${
                isSelected
                  ? "border-zinc-400 bg-zinc-800"
                  : inMonth
                  ? "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-800/60"
                  : "border-zinc-900 bg-zinc-950/20 text-zinc-600 hover:bg-zinc-900/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium ${
                    isToday
                      ? `${accent?.btn || "bg-violet-600"} text-white`
                      : inMonth
                      ? "text-zinc-200"
                      : "text-zinc-600"
                  }`}
                >
                  {date.getDate()}
                </span>
                {dayEvents.length > 0 && (
                  <span className="text-[10px] text-zinc-400">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 2).map((ev) => {
                  const cat =
                    categoryMap[ev.category] || EVENT_CATEGORIES[0];
                  return (
                    <div
                      key={ev.id}
                      className={`truncate rounded px-1 py-0.5 text-[10px] font-medium border ${cat.bgSoft} ${cat.text}`}
                      title={`${cat.label}: ${ev.title} (${ev.assignee || "Moi"})`}
                    >
                      {ev.title}
                    </div>
                  );
                })}
                {dayEvents.length > 2 && (
                  <div className="text-[10px] text-zinc-400">
                    +{dayEvents.length - 2} autre(s)
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Ajout rapide + événements du jour sélectionné */}
      <div className="mt-4 border-t border-zinc-800 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">
            Jour sélectionné :{" "}
            <strong className="text-zinc-100">{selectedDateKey}</strong>
          </span>
          <span className="text-[11px] text-zinc-500">
            {selectedEvents.length} événement(s)
          </span>
        </div>

        <form
          onSubmit={handleAddEvent}
          className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-12"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Tournage Short, montage..."
            className="rounded-lg border border-zinc-700/80 bg-zinc-950/80 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none sm:col-span-5"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-zinc-700/80 bg-zinc-950/80 px-2 py-1.5 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none sm:col-span-3"
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
          <select
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            className="rounded-lg border border-zinc-700/80 bg-zinc-950/80 px-2 py-1.5 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none sm:col-span-2"
          >
            {assigneeOptions.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white transition sm:col-span-2 ${
              accent?.btn || "bg-violet-600 hover:bg-violet-500"
            }`}
          >
            + Ajouter
          </button>
        </form>

        {selectedEvents.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-800 py-3 text-center text-xs text-zinc-500">
            Rien de prévu ce jour-là. Clique sur une case puis ajoute un événement.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {selectedEvents.map((ev) => {
              const cat = categoryMap[ev.category] || EVENT_CATEGORIES[0];
              return (
                <li
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${cat.color}`}
                    />
                    <span className="truncate font-medium text-zinc-100">
                      {ev.title}
                    </span>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] ${cat.bgSoft} ${cat.text}`}
                    >
                      {cat.label}
                    </span>
                    {ev.assignee && (
                      <span className="shrink-0 text-[11px] text-zinc-400">
                        · {ev.assignee}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    aria-label="Supprimer l'événement"
                    className="rounded px-1.5 py-0.5 text-[11px] text-zinc-400 hover:bg-zinc-800 hover:text-rose-400"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
