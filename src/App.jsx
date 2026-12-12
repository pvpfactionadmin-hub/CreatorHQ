import React, { useState } from "react";
import { WorkspaceProvider, useWorkspace } from "./context/WorkspaceContext";
import { AVAILABLE_WIDGET_TYPES } from "./data/defaultData";
import CalendarWidget from "./components/CalendarWidget";

function FallbackWidget({ widget }) {
  const { currentWorkspace, updateCurrentWorkspace } = useWorkspace();

  const renderBody = () => {
    switch (widget.type) {
      case "notes":
        return (
          <textarea
            value={currentWorkspace.notes || ""}
            onChange={(e) =>
              updateCurrentWorkspace((prev) => ({
                ...prev,
                notes: e.target.value,
              }))
            }
            rows={5}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
            placeholder="Écris tes notes ici..."
          />
        );
      case "team":
        return (
          <ul className="space-y-1.5 text-xs">
            {(currentWorkspace.team || []).map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1.5"
              >
                <span>
                  <strong className="text-zinc-100">{m.name}</strong> ·{" "}
                  <span className="text-zinc-400">{m.role}</span>
                </span>
                <span className="text-zinc-400">{m.status}</span>
              </li>
            ))}
          </ul>
        );
      case "ideas":
        return (
          <ul className="space-y-1.5 text-xs">
            {(currentWorkspace.ideas || []).map((idea) => (
              <li
                key={idea.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1.5"
              >
                <span className="text-zinc-200">{idea.text}</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
                  {idea.tag}
                </span>
              </li>
            ))}
          </ul>
        );
      case "pipeline":
        return (
          <ul className="space-y-1.5 text-xs">
            {(currentWorkspace.videos || []).map((vid) => (
              <li
                key={vid.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1.5"
              >
                <span className="font-medium text-zinc-100">{vid.title}</span>
                <span className="text-zinc-400">
                  {vid.stage} · {vid.assignee}
                </span>
              </li>
            ))}
          </ul>
        );
      case "checklist":
        return (
          <ul className="space-y-1.5 text-xs">
            {(currentWorkspace.checklist || []).map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1.5 text-zinc-200"
              >
                <input
                  type="checkbox"
                  checked={Boolean(item.done)}
                  onChange={() =>
                    updateCurrentWorkspace((prev) => ({
                      ...prev,
                      checklist: (prev.checklist || []).map((c) =>
                        c.id === item.id ? { ...c, done: !c.done } : c
                      ),
                    }))
                  }
                />
                <span className={item.done ? "line-through text-zinc-500" : ""}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        );
      case "goals":
        return (
          <div className="space-y-2.5 text-xs">
            {(currentWorkspace.goals || []).map((g) => {
              const pct = Math.min(
                100,
                Math.round(((g.current || 0) / (g.target || 1)) * 100)
              );
              return (
                <div
                  key={g.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-2.5"
                >
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-zinc-200">{g.label}</span>
                    <span className="text-zinc-400">
                      {g.current} / {g.target} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full bg-violet-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        );
      case "sponsors":
        return (
          <ul className="space-y-1.5 text-xs">
            {(currentWorkspace.sponsors || []).map((sp) => (
              <li
                key={sp.id}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1.5"
              >
                <span className="font-medium text-zinc-100">{sp.brand}</span>
                <span className="text-zinc-400">
                  {sp.amount} · {sp.status}
                </span>
              </li>
            ))}
          </ul>
        );
      default:
        return (
          <p className="text-xs text-zinc-500">
            Widget « {widget.type} » en préparation.
          </p>
        );
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 text-zinc-100">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{widget.title}</h3>
        <span className="text-[11px] text-zinc-500">{widget.type}</span>
      </div>
      {renderBody()}
    </div>
  );
}

function Dashboard() {
  const {
    workspaces,
    currentWorkspace,
    setActiveId,
    createProfile,
    updateCurrentWorkspace,
    editMode,
    setEditMode,
    accent,
  } = useWorkspace();

  const [newProfileName, setNewProfileName] = useState("");
  const [selectedWidgetType, setSelectedWidgetType] = useState(
    AVAILABLE_WIDGET_TYPES[0]?.type || "calendar"
  );

  if (!currentWorkspace) return null;

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    createProfile(newProfileName);
    setNewProfileName("");
  };

  const handleAddWidget = (e) => {
    e.preventDefault();
    const meta = AVAILABLE_WIDGET_TYPES.find(
      (w) => w.type === selectedWidgetType
    );
    const newWidget = {
      id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: selectedWidgetType,
      title: meta?.label || selectedWidgetType,
      span: meta?.defaultSpan || 1,
    };
    updateCurrentWorkspace((prev) => ({
      ...prev,
      widgets: [...(prev.widgets || []), newWidget],
    }));
  };

  const handleRemoveWidget = (widgetId) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      widgets: (prev.widgets || []).filter((w) => w.id !== widgetId),
    }));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Barre supérieure */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{currentWorkspace.panelTitle}</h1>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs ${
                  accent?.badge || ""
                }`}
              >
                {currentWorkspace.username}
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              {currentWorkspace.panelSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currentWorkspace.id}
              onChange={(e) => setActiveId(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.username}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white ${
                accent?.btn || "bg-violet-600 hover:bg-violet-500"
              }`}
            >
              {editMode ? "Terminer l'édition" : "Personnaliser"}
            </button>
          </div>
        </header>

        {/* Panneau d'édition rapide */}
        {editMode && (
          <section className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 md:grid-cols-2">
            <form onSubmit={handleAddWidget} className="flex gap-2">
              <select
                value={selectedWidgetType}
                onChange={(e) => setSelectedWidgetType(e.target.value)}
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
              >
                {AVAILABLE_WIDGET_TYPES.map((w) => (
                  <option key={w.type} value={w.type}>
                    {w.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white ${
                  accent?.btn || "bg-violet-600 hover:bg-violet-500"
                }`}
              >
                + Widget
              </button>
            </form>

            <form onSubmit={handleCreateProfile} className="flex gap-2">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="Nouveau profil créateur..."
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500"
              />
              <button
                type="submit"
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
              >
                Créer profil
              </button>
            </form>
          </section>
        )}

        {/* Grille des widgets */}
        <main className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(currentWorkspace.widgets || []).map((widget) => {
            const spanClass = widget.span === 2 ? "md:col-span-2" : "md:col-span-1";
            return (
              <div key={widget.id} className={`relative ${spanClass}`}>
                {editMode && (
                  <button
                    type="button"
                    onClick={() => handleRemoveWidget(widget.id)}
                    className="absolute right-3 top-3 z-10 rounded-md border border-rose-500/40 bg-rose-950/80 px-2 py-0.5 text-[11px] text-rose-200 hover:bg-rose-900"
                  >
                    Retirer
                  </button>
                )}
                {widget.type === "calendar" ? (
                  <CalendarWidget widget={widget} />
                ) : (
                  <FallbackWidget widget={widget} />
                )}
              </div>
            );
          })}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <Dashboard />
    </WorkspaceProvider>
  );
}
