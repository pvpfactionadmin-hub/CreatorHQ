export const AVAILABLE_WIDGET_TYPES = [
  {
    type: 'calendar',
    label: 'Calendrier 2-Clics',
    description: 'Planifie tournages, montages et sorties en 2 clics sur chaque jour.',
    defaultSpan: 2,
  },
  {
    type: 'pipeline',
    label: 'Pipeline Vidéos',
    description: 'Suivi rapide des vidéos (Idée, Tournage, Montage, Prêt).',
    defaultSpan: 2,
  },
  {
    type: 'team',
    label: 'Mon Équipe & Rôles',
    description: 'Ajoute monteurs, miniamakers, modos et leurs tâches.',
    defaultSpan: 1,
  },
  {
    type: 'ideas',
    label: 'Boîte à Idées',
    description: 'Note tes concepts de vidéos et shorts à la volée.',
    defaultSpan: 1,
  },
  {
    type: 'checklist',
    label: 'Checklist Tournage / Live',
    description: 'Vérifie son, lumière, OBS et scène avant de lancer.',
    defaultSpan: 1,
  },
  {
    type: 'goals',
    label: 'Objectifs & Compteurs',
    description: 'Suis tes paliers (abonnés, vidéos publiées, revenus).',
    defaultSpan: 1,
  },
  {
    type: 'notes',
    label: 'Bloc-Notes Rapide',
    description: 'Espace libre pour scripts, liens ou pense-bêtes.',
    defaultSpan: 1,
  },
  {
    type: 'sponsors',
    label: 'Suivi Sponsors & Collabs',
    description: 'Gère tes partenariats, deadlines et statuts.',
    defaultSpan: 1,
  },
];

export const ACCENT_THEMES = [
  { id: 'violet', name: 'Violet Studio', primary: '#8b5cf6', badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30', btn: 'bg-violet-600 hover:bg-violet-500' },
  { id: 'emerald', name: 'Émeraude', primary: '#10b981', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', btn: 'bg-emerald-600 hover:bg-emerald-500' },
  { id: 'sky', name: 'Bleu Cyber', primary: '#0ea5e9', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30', btn: 'bg-sky-600 hover:bg-sky-500' },
  { id: 'rose', name: 'Rose Néon', primary: '#f43f5e', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30', btn: 'bg-rose-600 hover:bg-rose-500' },
  { id: 'amber', name: 'Or Créateur', primary: '#f59e0b', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30', btn: 'bg-amber-600 hover:bg-amber-500' },
];

export const EVENT_CATEGORIES = [
  { id: 'tournage', label: 'Tournage', color: 'bg-rose-500', text: 'text-rose-200', bgSoft: 'bg-rose-500/20 border-rose-500/40' },
  { id: 'montage', label: 'Montage', color: 'bg-amber-500', text: 'text-amber-200', bgSoft: 'bg-amber-500/20 border-amber-500/40' },
  { id: 'miniature', label: 'Miniature', color: 'bg-sky-500', text: 'text-sky-200', bgSoft: 'bg-sky-500/20 border-sky-500/40' },
  { id: 'publication', label: 'Publication', color: 'bg-emerald-500', text: 'text-emerald-200', bgSoft: 'bg-emerald-500/20 border-emerald-500/40' },
  { id: 'live', label: 'Live / Event', color: 'bg-violet-500', text: 'text-violet-200', bgSoft: 'bg-violet-500/20 border-violet-500/40' },
];

export function createDefaultWorkspace(username) {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d1 = String(Math.min(28, today.getDate())).padStart(2, '0');
  const d2 = String(Math.min(28, today.getDate() + 2)).padStart(2, '0');

  return {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    username,
    panelTitle: `Studio de ${username}`,
    panelSubtitle: 'Mon espace perso de création',
    accentId: 'violet',
    widgets: [
      { id: 'w_cal', type: 'calendar', title: 'Planning & Sorties', span: 2 },
      { id: 'w_team', type: 'team', title: 'Mon Équipe', span: 1 },
      { id: 'w_ideas', type: 'ideas', title: 'Idées de Vidéos', span: 1 },
      { id: 'w_pipe', type: 'pipeline', title: 'Production en cours', span: 2 },
      { id: 'w_check', type: 'checklist', title: 'Checklist Avant Tournage', span: 1 },
      { id: 'w_goals', type: 'goals', title: 'Mes Objectifs', span: 1 },
    ],
    events: [
      { id: 'ev_1', date: `${y}-${m}-${d1}`, title: 'Tournage Concept Vidéo', category: 'tournage', assignee: 'Moi' },
      { id: 'ev_2', date: `${y}-${m}-${d2}`, title: 'Sortie Vidéo Principale 18h', category: 'publication', assignee: 'Équipe' },
    ],
    team: [
      { id: 'tm_1', name: 'Alex', role: 'Monteur Principal', status: 'Dispo' },
      { id: 'tm_2', name: 'Sami', role: 'MiniaMaker', status: 'En cours' },
    ],
    ideas: [
      { id: 'id_1', text: 'Tester un défi 24h avec la commu', tag: 'Concept' },
      { id: 'id_2', text: 'Short best-of des meilleurs fails', tag: 'Short' },
    ],
    videos: [
      { id: 'vid_1', title: 'Épisode 1 — Le Grand Lancement', stage: 'Montage', assignee: 'Alex' },
      { id: 'vid_2', title: 'Top 5 Astuces Créateurs', stage: 'Idée', assignee: 'Moi' },
    ],
    checklist: [
      { id: 'chk_1', text: 'Micro branché & gain vérifié', done: true },
      { id: 'chk_2', text: 'Batterie caméra à 100%', done: false },
      { id: 'chk_3', text: 'Scène OBS + enregistrement 60fps', done: false },
    ],
    goals: [
      { id: 'gl_1', label: 'Vidéos ce mois-ci', current: 3, target: 8 },
      { id: 'gl_2', label: 'Objectif Abonnés', current: 12500, target: 20000 },
    ],
    notes: 'Écris ici tes scripts, idées d’intro ou liens utiles...',
    sponsors: [
      { id: 'sp_1', brand: 'NordVPN / Sponsor Tech', amount: '500€', status: 'Validé' },
    ],
  };
}
