"use client";
/* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  ExternalLink,
  FileCheck2,
  FileText,
  Filter,
  Globe2,
  Mail,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  UserPlus,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
type Kind = "funding" | "national" | "international";
type SettingsTab = "account" | "preferences" | "security" | "sources" | "users";
const settingsRoutes: Record<SettingsTab, string> = {
  account: "/perfil",
  preferences: "/perfil/interesses",
  security: "/perfil/seguranca",
  sources: "/admin/fontes",
  users: "/admin/usuarios",
};
const tabFromPath = (path: string): SettingsTab | null =>
  path === "/perfil"
    ? "account"
    : path === "/perfil/interesses"
      ? "preferences"
      : path === "/perfil/seguranca"
        ? "security"
      : path === "/admin/fontes"
        ? "sources"
        : path === "/admin/usuarios"
          ? "users"
          : null;
type Grant = {
  id: number;
  kind: Kind;
  title: string;
  agency: string;
  area: string;
  summary: string;
  published: string;
  end: string;
  days: number;
  value: string;
  url: string;
  pdfUrl?: string;
  docs: string[];
  featured?: boolean;
};
type Profile = {
  name: string;
  email: string;
  institution: string;
  campus: string;
  role: string;
  areas: string[];
  agencies: string[];
  dailyAlerts: boolean;
  emailAlerts: boolean;
};
type Source = { id: number; name: string; url: string; active: boolean };
type Note = {
  id: number;
  title: string;
  message: string;
  url: string;
  read: boolean;
  createdAt: string;
};
type ManagedUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  mustChangePassword: boolean;
  createdAt: string;
};
const grants: Grant[] = [
  {
    id: 1,
    kind: "funding",
    title: "Apoio à Pesquisa, Desenvolvimento e Inovação em Biotecnologia",
    agency: "CNPq",
    area: "Biotecnologia",
    summary:
      "Projetos em biotecnologia para saúde humana, agropecuária, meio ambiente e indústria.",
    published: "03/08/2026",
    end: "18/09/2026",
    days: 13,
    value: "Consultar faixas no edital",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/todas-as-chamadas/chamadas-2026/chamada-no-24-2026/chamada-publica-cnpq-N-24-2026",
    featured: true,
    docs: [
      "Formulário na Plataforma Carlos Chagas",
      "Projeto de pesquisa",
      "Currículo Lattes atualizado",
      "Orçamento e cronograma",
      "Anuência institucional",
    ],
  },
  {
    id: 2,
    kind: "funding",
    title: "Apoio a Eventos de Empreendedorismo e Inovação — 2ª rodada",
    agency: "CNPq",
    area: "Empreendedorismo",
    summary:
      "Apoio a eventos que promovam inovação, propriedade intelectual e aproximação entre academia e empresas.",
    published: "28/04/2026",
    end: "18/09/2026",
    days: 13,
    value: "Conforme modalidade",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/todas-as-chamadas/chamadas-2026/chamada-no-13-2026/chamada-publica-cnpq-N-13-2026",
    docs: [
      "Formulário eletrônico",
      "Projeto e programação do evento",
      "Orçamento detalhado",
      "Currículo Lattes",
      "Documentos da instituição",
    ],
  },
  {
    id: 3,
    kind: "funding",
    title: "CNPq/ERC — colaboração com projetos europeus",
    agency: "CNPq",
    area: "Cooperação Internacional",
    summary:
      "Colaboração de pesquisadores brasileiros com projetos financiados pelo European Research Council.",
    published: "04/08/2026",
    end: "30/09/2026",
    days: 25,
    value: "Até R$ 200 mil por projeto",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/todas-as-chamadas/chamadas-2026/chamada-no-21-2026/chamada-publica-cnpq-N-21-2026",
    docs: [
      "Manifestação de interesse",
      "Projeto de cooperação",
      "Currículo Lattes",
      "Carta do pesquisador ERC",
      "Plano de trabalho",
    ],
  },
  {
    id: 4,
    kind: "funding",
    title: "RHAE IA — Pesquisador na Empresa",
    agency: "CNPq",
    area: "Inteligência Artificial",
    summary:
      "PD&I com inserção de pesquisadores em empresas inovadoras e startups de inteligência artificial.",
    published: "19/08/2026",
    end: "09/10/2026",
    days: 34,
    value: "Bolsas conforme plano de trabalho",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/todas-as-chamadas/chamadas-2026/chamada-no-29-2026/chamada-publica-cnpq-N-29-2026",
    featured: true,
    docs: [
      "Projeto de PD&I",
      "Plano dos bolsistas",
      "Documentação da empresa",
      "Currículos da equipe",
      "Orçamento e cronograma",
    ],
  },
  {
    id: 5,
    kind: "funding",
    title: "MAI/DAI 2026 — Mestrado e Doutorado para Inovação",
    agency: "CNPq/CAPES",
    area: "Formação e Inovação",
    summary:
      "Formação de mestres e doutores em projetos desenvolvidos por universidades em parceria com empresas.",
    published: "19/08/2026",
    end: "11/12/2026",
    days: 97,
    value: "Bolsas e auxílio conforme chamada",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/todas-as-chamadas/chamadas-2026/chamada-no-30-2026/chamada-publica-cnpq-N-30-2026",
    docs: [
      "Proposta institucional",
      "Projetos em parceria",
      "Cartas das empresas",
      "Plano de formação",
      "Currículos dos coordenadores",
    ],
  },
  {
    id: 6,
    kind: "funding",
    title: "Chamada bilateral CNPq/ANR Brasil–França",
    agency: "CNPq",
    area: "Cooperação Internacional",
    summary:
      "Projetos conjuntos entre grupos brasileiros e franceses para desenvolvimento científico e tecnológico.",
    published: "03/09/2026",
    end: "31/03/2027",
    days: 207,
    value: "R$ 6 milhões no total",
    url: "https://www.gov.br/cnpq/pt-br/chamadas/todas-as-chamadas/chamadas-2026/chamada-no-32-2026/chamada-publica-cnpq-N-32-2026",
    docs: [
      "Projeto Brasil–França",
      "Plano bilateral",
      "Currículos das equipes",
      "Orçamento por país",
      "Carta da instituição parceira",
    ],
  },
  {
    id: 9,
    kind: "international",
    title: "PDSE — Doutorado-sanduíche no Exterior, Edital 22/2026",
    agency: "CAPES",
    area: "Mobilidade Internacional",
    summary:
      "Bolsas de 4 a 9 meses para estágio de doutorado no exterior; seleção interna da IES até 30 de setembro.",
    published: "01/07/2026",
    end: "03/11/2026",
    days: 59,
    value: "Mensalidade e auxílios",
    url: "https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/bolsas/bolsas-e-auxilios-internacionais/encontre-aqui/paises/multinacional/programa-de-doutorado-sanduiche-no-exterior-pdse",
    featured: true,
    docs: [
      "Proposta de pesquisa",
      "Carta do coorientador no exterior",
      "Comprovante de proficiência",
      "Currículo Lattes",
      "Aprovação na seleção interna",
    ],
  },
];
const blankProfile: Profile = {
  name: "",
  email: "",
  institution: "",
  campus: "",
  role: "",
  areas: [],
  agencies: [],
  dailyAlerts: true,
  emailAlerts: false,
};
const deadlineTime = (value: string) => {
  const [day, month, year] = value.split("/").map(Number);
  return day && month && year
    ? Date.UTC(year, month - 1, day, 23, 59, 59)
    : Number.NaN;
};
const daysLeft = (grant: Grant) =>
  Math.max(0, Math.ceil((deadlineTime(grant.end) - Date.now()) / 86400000));
export default function Home() {
  const [auth, setAuth] = useState<"loading" | "guest" | "ok">("loading"),
    [login, setLogin] = useState({ email: "", password: "" }),
    [loginError, setLoginError] = useState(""),
    [authView, setAuthView] = useState<"login" | "register" | null>(null),
    [registration, setRegistration] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [kind, setKind] = useState<Kind>("funding"),
    [query, setQuery] = useState(""),
    [area, setArea] = useState(""),
    [agency, setAgency] = useState(""),
    [deadline, setDeadline] = useState(""),
    [detail, setDetail] = useState<Grant | null>(null);
  const [profile, setProfile] = useState(blankProfile),
    [draft, setDraft] = useState(blankProfile),
    [profileOpen, setProfileOpen] = useState(false),
    [isAdmin, setIsAdmin] = useState(false),
    [tab, setTab] = useState<SettingsTab>("account"),
    [saving, setSaving] = useState(false),
    [saved, setSaved] = useState(false);
  const [accountSource, setAccountSource] = useState<"chatgpt" | "site">("site"),
    [mustChangePassword, setMustChangePassword] = useState(false),
    [passwordDraft, setPasswordDraft] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" }),
    [passwordError, setPasswordError] = useState("");
  const [sources, setSources] = useState<Source[]>([]),
    [sourceDraft, setSourceDraft] = useState({
      id: 0,
      name: "",
      url: "",
      active: true,
    }),
    [users, setUsers] = useState<ManagedUser[]>([]),
    [userDraft, setUserDraft] = useState({ name: "", email: "", password: "" }),
    [resetTarget, setResetTarget] = useState<ManagedUser | null>(null),
    [resetPassword, setResetPassword] = useState(""),
    [resetError, setResetError] = useState(""),
    [formError, setFormError] = useState("");
  const [notes, setNotes] = useState<Note[]>([]),
    [notesOpen, setNotesOpen] = useState(false);
  const [liveGrants, setLiveGrants] = useState<Grant[]>(grants),
    [lastScan, setLastScan] = useState<string | null>(null);
  async function bootstrap() {
    const me = await fetch("/api/auth/me");
    if (!me.ok) {
      setAuth("guest");
      setProfileOpen(false);
      if (tabFromPath(window.location.pathname)) window.history.replaceState({}, "", "/");
      loadOpportunities();
      return;
    }
    const session = (await me.json()).user;
    setAuth("ok");
    setAccountSource(session.source);
    setMustChangePassword(Boolean(session.mustChangePassword));
    if (session.mustChangePassword) {
      setTab("security");
      setProfileOpen(true);
      window.history.replaceState({}, "", settingsRoutes.security);
    }
    const p = await fetch("/api/profile").then((r) => r.json());
    if (p.profile) {
      setProfile(p.profile);
      setDraft(p.profile);
    }
    setIsAdmin(Boolean(p.isAdmin));
    if (p.isAdmin) {
      loadSources();
      loadUsers();
    }
    loadNotes();
    loadOpportunities();
  }
  // A sessão é verificada uma vez ao abrir o observatório.
  useEffect(() => {
    void bootstrap();
  }, []);
  useEffect(() => {
    const syncRoute = () => {
      const routeTab = tabFromPath(window.location.pathname);
      if (routeTab) {
        setTab(routeTab);
        setProfileOpen(true);
      } else {
        setProfileOpen(false);
      }
    };
    syncRoute();
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);
  function openSettings(nextTab: SettingsTab) {
    if (mustChangePassword) nextTab = "security";
    const safeTab = !isAdmin && (nextTab === "sources" || nextTab === "users")
      ? "account"
      : nextTab;
    setTab(safeTab);
    setProfileOpen(true);
    window.history.pushState({}, "", settingsRoutes[safeTab]);
  }
  function closeSettings() {
    if (mustChangePassword) return;
    setProfileOpen(false);
    window.history.pushState({}, "", "/");
  }
  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(login),
    });
    if (!r.ok) {
      setLoginError((await r.json()).error || "Não foi possível entrar.");
      return;
    }
    await bootstrap();
    setAuthView(null);
  }
  async function register(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(registration),
    });
    const data = await response.json();
    if (!response.ok) {
      setLoginError(data.error || "Não foi possível concluir o cadastro.");
      return;
    }
    setRegistration({ name: "", email: "", password: "", confirmPassword: "" });
    await bootstrap();
    setAuthView(null);
  }
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    location.reload();
  }
  async function loadNotes() {
    const r = await fetch("/api/notifications");
    if (r.ok) setNotes((await r.json()).notifications || []);
  }
  async function loadOpportunities() {
    const r = await fetch("/api/opportunities");
    if (!r.ok) return;
    const data = await r.json();
    setLiveGrants(
      data.scan?.lastRun ? data.opportunities || [] : grants,
    );
    setLastScan(data.scan?.lastRun || null);
  }
  async function readNote(id: number) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNotes((v) => v.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }
  async function readAll() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    setNotes((v) => v.map((n) => ({ ...n, read: true })));
  }
  async function loadSources() {
    const r = await fetch("/api/sources");
    if (r.ok) setSources((await r.json()).sources || []);
  }
  async function loadUsers() {
    const r = await fetch("/api/users");
    if (r.ok) setUsers((await r.json()).users || []);
  }
  async function saveProfile() {
    setSaving(true);
    const r = await fetch("/api/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (r.ok) {
      const d = await r.json();
      setProfile(d.profile);
      setDraft(d.profile);
      flash();
    }
    setSaving(false);
  }
  function flash() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }
  async function saveSource() {
    setFormError("");
    const r = await fetch("/api/sources", {
      method: sourceDraft.id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(sourceDraft),
    });
    const d = await r.json();
    if (!r.ok) {
      setFormError(d.error);
      return;
    }
    setSourceDraft({ id: 0, name: "", url: "", active: true });
    await loadSources();
    flash();
  }
  async function toggleSource(s: Source) {
    await fetch("/api/sources", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...s, active: !s.active }),
    });
    loadSources();
  }
  async function deleteSource(id: number) {
    await fetch("/api/sources", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadSources();
  }
  async function createUser() {
    setFormError("");
    const r = await fetch("/api/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(userDraft),
      }),
      d = await r.json();
    if (!r.ok) {
      setFormError(d.error);
      return;
    }
    setUserDraft({ name: "", email: "", password: "" });
    await loadUsers();
    flash();
  }
  async function toggleUser(u: ManagedUser) {
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: u.id, active: !u.active }),
    });
    loadUsers();
  }
  async function toggleAdmin(u: ManagedUser) {
    setFormError("");
    const response = await fetch("/api/users", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: u.id, role: u.role === "admin" ? "user" : "admin" }),
    });
    const data = await response.json();
    if (!response.ok) {
      setFormError(data.error || "Não foi possível alterar o acesso.");
      return;
    }
    await loadUsers();
    flash();
  }
  async function changePassword() {
    setPasswordError("");
    setSaving(true);
    const response = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(passwordDraft),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setPasswordError(data.error || "Não foi possível alterar a senha.");
      return;
    }
    setPasswordDraft({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setMustChangePassword(false);
    flash();
  }
  async function resetUserPassword() {
    if (!resetTarget) return;
    setResetError("");
    if (resetPassword.length < 8) {
      setResetError("A senha temporária deve ter ao menos 8 caracteres.");
      return;
    }
    const response = await fetch("/api/users", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: resetTarget.id, password: resetPassword }),
    });
    const data = await response.json();
    if (!response.ok) {
      setResetError(data.error || "Não foi possível redefinir a senha.");
      return;
    }
    setResetTarget(null);
    setResetPassword("");
    await loadUsers();
    flash();
  }
  const openGrants = liveGrants.filter(
    (g) => deadlineTime(g.end) >= Date.now(),
  );
  const current = openGrants.filter((g) => g.kind === kind),
    areas = [...new Set(current.map((g) => g.area))],
    agencies = [...new Set(current.map((g) => g.agency))];
  const filtered = useMemo(
    () =>
      current
        .filter(
          (g) =>
            `${g.title} ${g.agency} ${g.area} ${g.summary}`
              .toLowerCase()
              .includes(query.toLowerCase()) &&
            (!area || g.area === area) &&
            (!agency || g.agency === agency) &&
            (!deadline ||
              (deadline === "30" ? daysLeft(g) <= 30 : daysLeft(g) <= 90)),
        )
        .sort((a, b) => daysLeft(a) - daysLeft(b)),
    [current, query, area, agency, deadline],
  );
  const unread = notes.filter((n) => !n.read).length;
  if (auth === "loading")
    return (
      <main className="loadingPage">
        <img src="/observatorio-logo-v3.webp" alt="" />
        <p>Preparando seu observatório…</p>
      </main>
    );
  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#inicio">
          <img src="/observatorio-logo-v3.webp" alt="" />
          <span>
            <strong>Observatório</strong>
            <small>Editais & Bolsas</small>
          </span>
        </a>
        <div className="topActions">
          <span className="verified">
            <i />{" "}
            {lastScan
              ? `Varredura automática em ${new Date(lastScan).toLocaleString("pt-BR", { timeZone: "America/Fortaleza" })}`
              : "Aguardando primeira varredura automática"}
          </span>
          {auth === "ok" ? <><div className="noteWrap">
            <button
              className="iconBtn"
              aria-label="Notificações"
              onClick={() => setNotesOpen(!notesOpen)}
            >
              <Bell size={18} />
              {unread > 0 && <b>{unread}</b>}
            </button>
            {notesOpen && (
              <section className="notePanel">
                <div>
                  <strong>Notificações</strong>
                  <button onClick={readAll}>Marcar todas como lidas</button>
                </div>
                {notes.map((n) => (
                  <a
                    key={n.id}
                    className={n.read ? "read" : ""}
                    href={n.url}
                    target={n.url.startsWith("http") ? "_blank" : undefined}
                    onClick={() => readNote(n.id)}
                  >
                    <i />
                    <span>
                      <strong>{n.title}</strong>
                      <small>{n.message}</small>
                    </span>
                    <ChevronRight />
                  </a>
                ))}
              </section>
            )}
          </div>
          <button className="profileBtn" onClick={() => openSettings("account")}>
            <span>
              {profile.name
                .split(" ")
                .map((x) => x[0])
                .slice(0, 2)
                .join("")}
            </span>
            <em>{profile.name.split(" ")[0]}</em>
            <ChevronRight />
          </button></> : <div className="guestActions">
            <button className="secondary" onClick={() => { setAuthView("login"); setLoginError(""); }}>Entrar</button>
            <button className="primary" onClick={() => { setAuthView("register"); setLoginError(""); }}>Criar conta</button>
          </div>}
        </div>
      </header>
      <section className="hero" id="inicio">
        <div className="heroGlow" />
        <div className="heroCopy">
          <p className="eyebrow">
            <Sparkles /> Observatório de oportunidades acadêmicas
          </p>
          <h1>
            Boas ideias merecem
            <br />
            <span>o apoio certo.</span>
          </h1>
          <p>
            Monitore fontes oficiais, antecipe prazos e organize os documentos
            essenciais para transformar pesquisa e formação em impacto.
          </p>
          <div className="heroActions">
            <a href="#editais" className="primary">
              <Search /> Explorar oportunidades
            </a>
            <button className="secondary" onClick={() => auth === "ok" ? openSettings("preferences") : setAuthView("register")}>
              <Settings2 /> {auth === "ok" ? "Ajustar meu perfil" : "Criar alertas personalizados"}
            </button>
          </div>
        </div>
        <div className="heroVisual brandStage">
          <img
            src="/observatorio-logo-v3.webp"
            alt="Marca do Observatório de Editais"
          />
          <div className="floatCard cardA">
            <span>
              <Sparkles />
            </span>
            <div>
              <strong>{openGrants.length} oportunidades</strong>
              <small>em três categorias</small>
            </div>
          </div>
          <div className="floatCard cardB">
            <span>
              <Clock3 />
            </span>
            <div>
              <strong>{unread} alertas novos</strong>
              <small>na sua central</small>
            </div>
          </div>
        </div>
      </section>
      <section className="dashboard" id="editais">
        <div className="categoryTabs">
          {(
            [
              {
                id: "funding",
                label: "Editais de fomento",
                desc: "Prioridade",
                icon: <FileCheck2 />,
              },
              {
                id: "national",
                label: "Bolsas nacionais",
                desc: "Formação no Brasil",
                icon: <BookOpen />,
              },
              {
                id: "international",
                label: "Oportunidades internacionais",
                desc: "Mobilidade e cooperação",
                icon: <Globe2 />,
              },
            ] as const
          ).map((x) => (
            <button
              key={x.id}
              className={kind === x.id ? "active" : ""}
              onClick={() => {
                setKind(x.id);
                setArea("");
                setAgency("");
                setDeadline("");
              }}
            >
              {x.icon}
              <span>
                <strong>{x.label}</strong>
                <small>{x.desc}</small>
              </span>
              <b>{openGrants.filter((g) => g.kind === x.id).length}</b>
            </button>
          ))}
        </div>
        <div className="stats">
          <article>
            <span className="statIcon blue">
              <FileCheck2 />
            </span>
            <div>
              <strong>{current.length}</strong>
              <small>Oportunidades listadas</small>
            </div>
          </article>
          <article>
            <span className="statIcon amber">
              <Clock3 />
            </span>
            <div>
              <strong>{current.filter((g) => daysLeft(g) <= 30).length}</strong>
              <small>Encerram em 30 dias</small>
            </div>
          </article>
          <article>
            <span className="statIcon violet">
              <BookOpen />
            </span>
            <div>
              <strong>{areas.length}</strong>
              <small>Áreas contempladas</small>
            </div>
          </article>
          <article>
            <span className="statIcon green">
              <Building2 />
            </span>
            <div>
              <strong>{agencies.length}</strong>
              <small>Instituições nesta aba</small>
            </div>
          </article>
        </div>
        <div className="panel">
          <div className="panelHead">
            <div>
              <p className="eyebrow">Oportunidades abertas</p>
              <h2>
                {kind === "funding"
                  ? "Editais de fomento"
                  : kind === "national"
                    ? "Bolsas nacionais"
                    : "Oportunidades internacionais"}
              </h2>
            </div>
            <div className="sync">
              <i /> Dados conferidos nas páginas oficiais
            </div>
          </div>
          <div className="searchBox">
            <Search />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, instituição ou palavra-chave"
            />
          </div>
          <div className="filters">
            <span>
              <Filter /> Filtrar
            </span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">Todas as áreas</option>
              {areas.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select value={agency} onChange={(e) => setAgency(e.target.value)}>
              <option value="">Todas as instituições</option>
              {agencies.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            >
              <option value="">Qualquer prazo</option>
              <option value="30">Até 30 dias</option>
              <option value="90">Até 90 dias</option>
            </select>
          </div>
          <div className="resultsHead">
            <p>
              <strong>{filtered.length}</strong> oportunidades encontradas
            </p>
            <span>Ordenadas pelo prazo mais próximo</span>
          </div>
          <div className="grantList">
            {filtered.map((g) => (
              <article className="grant" key={g.id}>
                <div className="grantMain">
                  <div className="grantTags">
                    <span>{g.area}</span>
                    {g.featured && (
                      <span className="match">
                        <Sparkles /> Destaque
                      </span>
                    )}
                    {daysLeft(g) <= 30 && (
                      <span className="urgent">Prazo próximo</span>
                    )}
                  </div>
                  <h3>{g.title}</h3>
                  <p>{g.summary}</p>
                  <div className="meta">
                    <span>
                      <Building2 /> Instituição<strong>{g.agency}</strong>
                    </span>
                    <span>
                      <CircleDollarSign /> Valor<strong>{g.value}</strong>
                    </span>
                    <span>
                      <CalendarDays /> Publicação<strong>{g.published}</strong>
                    </span>
                  </div>
                </div>
                <aside>
                  <small>Inscrições até</small>
                  <strong>{g.end}</strong>
                  {daysLeft(g) < 100 && (
                    <span>{daysLeft(g)} dias restantes</span>
                  )}
                  <button onClick={() => setDetail(g)}>
                    Ver detalhes <ChevronRight />
                  </button>
                </aside>
              </article>
            ))}
            {!filtered.length && (
              <div className="empty">
                <Search />
                <h3>Nenhuma oportunidade aberta confirmada</h3>
                <p>
                  As fontes desta categoria continuam sendo monitoradas. Um item
                  só aparece aqui quando existe uma chamada específica, com
                  inscrições vigentes e página oficial identificada.
                </p>
              </div>
            )}
          </div>
          <div className="integrity">
            <FileCheck2 />
            <div>
              <strong>Transparência dos dados</strong>
              <p>
                Exibimos apenas chamadas específicas cuja página oficial informa
                um prazo de inscrição ainda vigente. Páginas gerais de programas
                ficam somente entre as fontes monitoradas. Eventuais
                retificações da instituição promotora sempre prevalecem.
              </p>
            </div>
          </div>
        </div>
      </section>
      <footer>
        <div className="institutionalStrip">
          <p>Uma iniciativa construída com</p>
          <div className="institutionalLogos">
            <figure className="ifceLogo">
              <img src="/logo-ifce-cedro.webp" alt="IFCE — Campus Cedro" />
            </figure>
            <figure className="cometaLogo">
              <img src="/logo-cometa.webp" alt="COMETA — Grupo de Pesquisa em Computação Multidisciplinar e Tecnologias Avançadas" />
            </figure>
            <figure className="incubatorLogo">
              <img src="/logo-incubadora.webp" alt="Incubadora de Empresas do IFCE — Campus Cedro" />
            </figure>
          </div>
        </div>
        <div className="footerBottom">
          <div className="brand">
            <img src="/observatorio-logo-v3.webp" alt="" />
            <span><strong>Observatório</strong><small>Editais & Bolsas</small></span>
          </div>
          <p>Pesquisa mais perto das oportunidades.</p>
        </div>
      </footer>
      {detail && (
        <div className="modalLayer" onMouseDown={() => setDetail(null)}>
          <section
            className="modal detailModal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button className="close" onClick={() => setDetail(null)}>
              <X />
            </button>
            <p className="eyebrow">
              {detail.agency} · {detail.area}
            </p>
            <h2>{detail.title}</h2>
            <p className="lead">{detail.summary}</p>
            <div className="detailGrid">
              <div>
                <small>Valor</small>
                <strong>{detail.value}</strong>
              </div>
              <div>
                <small>Publicação</small>
                <strong>{detail.published}</strong>
              </div>
              <div>
                <small>Prazo final</small>
                <strong>{detail.end}</strong>
              </div>
            </div>
            <h3>Documentos essenciais</h3>
            <ul className="docs">
              {detail.docs.map((d) => (
                <li key={d}>
                  <Check /> {d}
                </li>
              ))}
            </ul>
            <div className="detailActions">
              {detail.pdfUrl && (
                <a
                  className="secondary full"
                  href={detail.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir PDF oficial <FileText />
                </a>
              )}
              <a
                className="primary full"
                href={detail.url}
                target="_blank"
                rel="noreferrer"
              >
                Abrir oportunidade específica <ExternalLink />
              </a>
            </div>
          </section>
        </div>
      )}
      {authView && (
        <div className="modalLayer" onMouseDown={() => setAuthView(null)}>
          <form className="modal authModal" onSubmit={authView === "login" ? signIn : register} onMouseDown={(e) => e.stopPropagation()}>
            <button type="button" className="close" onClick={() => setAuthView(null)}><X /></button>
            <p className="eyebrow"><KeyRound /> Conta do observatório</p>
            <h2>{authView === "login" ? "Entrar" : "Crie sua conta gratuita"}</h2>
            <p>{authView === "login" ? "Acesse seus interesses e lembretes personalizados." : "O cadastro é opcional e cria uma conta comum para salvar interesses e receber alertas."}</p>
            {authView === "register" && <label>Nome completo<input required value={registration.name} onChange={(e) => setRegistration({ ...registration, name: e.target.value })} /></label>}
            <label>E-mail<input type="email" required value={authView === "login" ? login.email : registration.email} onChange={(e) => authView === "login" ? setLogin({ ...login, email: e.target.value }) : setRegistration({ ...registration, email: e.target.value })} placeholder="voce@instituicao.edu.br" /></label>
            <label>Senha<input type="password" required value={authView === "login" ? login.password : registration.password} onChange={(e) => authView === "login" ? setLogin({ ...login, password: e.target.value }) : setRegistration({ ...registration, password: e.target.value })} placeholder={authView === "register" ? "8 caracteres, uma letra e um número" : "Sua senha"} /></label>
            {authView === "register" && <label>Confirmar senha<input type="password" required value={registration.confirmPassword} onChange={(e) => setRegistration({ ...registration, confirmPassword: e.target.value })} /></label>}
            {loginError && <p className="formError">{loginError}</p>}
            <button className="primary full">{authView === "login" ? "Entrar" : "Criar conta comum"}</button>
            <button type="button" className="authSwitch" onClick={() => { setAuthView(authView === "login" ? "register" : "login"); setLoginError(""); }}>
              {authView === "login" ? "Ainda não tenho conta" : "Já tenho uma conta"}
            </button>
          </form>
        </div>
      )}
      {profileOpen && (
        <div className="modalLayer settingsPageLayer" onMouseDown={closeSettings}>
          <section
            className="modal settingsModal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {!mustChangePassword && (
              <button className="close" onClick={closeSettings}>
                <X />
              </button>
            )}
            <aside className="settingsMenu">
              <div className="settingsIdentity">
                <span>
                  {profile.name
                    .split(" ")
                    .map((x) => x[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <strong>{profile.name}</strong>
                <small>
                  {isAdmin ? "Administrador" : profile.role || "Usuário"}
                </small>
              </div>
              <nav>
                <button
                  className={tab === "account" ? "active" : ""}
                  onClick={() => openSettings("account")}
                >
                  <UserRound /> Meus dados
                </button>
                <button
                  className={tab === "preferences" ? "active" : ""}
                  onClick={() => openSettings("preferences")}
                >
                  <Bell /> Interesses e alertas
                </button>
                <button
                  className={tab === "security" ? "active" : ""}
                  onClick={() => openSettings("security")}
                >
                  <KeyRound /> Segurança e senha
                </button>
                {isAdmin && (
                  <>
                    <button
                      className={tab === "sources" ? "active" : ""}
                      onClick={() => openSettings("sources")}
                    >
                      <Globe2 /> Fontes monitoradas{" "}
                      <b>{sources.filter((s) => s.active).length}</b>
                    </button>
                    <button
                      className={tab === "users" ? "active" : ""}
                      onClick={() => openSettings("users")}
                    >
                      <UsersRound /> Usuários{" "}
                      <b>{users.filter((u) => u.active).length}</b>
                    </button>
                  </>
                )}
              </nav>
              <button className="logoutBtn" onClick={signOut}>
                <LogOut /> Sair
              </button>
            </aside>
            <div className="settingsContent">
              {tab === "account" || (!isAdmin && (tab === "sources" || tab === "users")) ? (
                <>
                  <div className="settingsHeading">
                    <p className="eyebrow">Configurações</p>
                    <h2>Meus dados</h2>
                    <p>
                      Mantenha suas informações pessoais e institucionais
                      atualizadas.
                    </p>
                  </div>
                  <div className="formGrid">
                    <label>
                      Nome completo
                      <input
                        value={draft.name}
                        onChange={(e) =>
                          setDraft({ ...draft, name: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      E-mail
                      <input value={draft.email} disabled />
                    </label>
                    <label className="wide">
                      Instituição
                      <input
                        value={draft.institution}
                        onChange={(e) =>
                          setDraft({ ...draft, institution: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Campus
                      <input
                        value={draft.campus}
                        onChange={(e) =>
                          setDraft({ ...draft, campus: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Cargo ou função
                      <input
                        value={draft.role}
                        onChange={(e) =>
                          setDraft({ ...draft, role: e.target.value })
                        }
                      />
                    </label>
                  </div>
                  <div className="modalActions">
                    <span className={saved ? "saveNote show" : "saveNote"}>
                      <Check /> Alterações salvas
                    </span>
                    <button
                      className="primary"
                      disabled={saving}
                      onClick={saveProfile}
                    >
                      {saving ? "Salvando…" : "Salvar dados"}
                    </button>
                  </div>
                </>
              ) : tab === "preferences" ? (
                <>
                  <div className="settingsHeading">
                    <p className="eyebrow">Personalização</p>
                    <h2>Interesses e alertas</h2>
                    <p>
                      Escolha as áreas que deseja acompanhar e como quer ser
                      avisado.
                    </p>
                  </div>
                  <fieldset>
                    <legend>Áreas de interesse</legend>
                    <div className="chips">
                      {[
                        "Inteligência Artificial",
                        "Saúde",
                        "Inovação",
                        "Educação",
                        "Meio Ambiente",
                        "Bolsas nacionais",
                        "Mobilidade Internacional",
                      ].map((x) => (
                        <button
                          className={draft.areas.includes(x) ? "selected" : ""}
                          key={x}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              areas: draft.areas.includes(x)
                                ? draft.areas.filter((a) => a !== x)
                                : [...draft.areas, x],
                            })
                          }
                        >
                          {draft.areas.includes(x) && <Check />}
                          {x}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={draft.dailyAlerts}
                      onChange={(e) =>
                        setDraft({ ...draft, dailyAlerts: e.target.checked })
                      }
                    />
                    <span />
                    <div>
                      <strong>Alertas na central de notificações</strong>
                      <small>
                        Destacar novas oportunidades e prazos relevantes.
                      </small>
                    </div>
                  </label>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={draft.emailAlerts}
                      onChange={(e) =>
                        setDraft({ ...draft, emailAlerts: e.target.checked })
                      }
                    />
                    <span />
                    <div>
                      <strong>
                        <Mail /> Alertas de novas oportunidades por e-mail
                      </strong>
                      <small>
                        Enviar somente quando surgir um novo edital e houver
                        mais de duas oportunidades abertas.
                      </small>
                    </div>
                  </label>
                  <div className="modalActions">
                    <span className={saved ? "saveNote show" : "saveNote"}>
                      <Check /> Alterações salvas
                    </span>
                    <button
                      className="primary"
                      disabled={saving}
                      onClick={saveProfile}
                    >
                      {saving ? "Salvando…" : "Salvar preferências"}
                    </button>
                  </div>
                </>
              ) : tab === "security" ? (
                <>
                  <div className="settingsHeading">
                    <p className="eyebrow">Segurança da conta</p>
                    <h2>{mustChangePassword ? "Crie sua senha definitiva" : "Alterar senha"}</h2>
                    <p>
                      {mustChangePassword
                        ? "Antes de continuar, substitua a senha temporária recebida do administrador."
                        : "Use uma senha exclusiva, com ao menos 8 caracteres, uma letra e um número."}
                    </p>
                  </div>
                  {accountSource === "chatgpt" ? (
                    <div className="securityNotice">
                      <KeyRound />
                      <div>
                        <strong>Senha gerenciada pelo ChatGPT</strong>
                        <p>Esta conta utiliza o acesso do ChatGPT e não possui senha própria no observatório.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="passwordForm">
                      <label>
                        {mustChangePassword ? "Senha temporária" : "Senha atual"}
                        <input type="password" autoComplete="current-password" value={passwordDraft.currentPassword} onChange={(e) => setPasswordDraft({ ...passwordDraft, currentPassword: e.target.value })} />
                      </label>
                      <label>
                        Nova senha
                        <input type="password" autoComplete="new-password" value={passwordDraft.newPassword} onChange={(e) => setPasswordDraft({ ...passwordDraft, newPassword: e.target.value })} />
                      </label>
                      <label>
                        Confirmar nova senha
                        <input type="password" autoComplete="new-password" value={passwordDraft.confirmPassword} onChange={(e) => setPasswordDraft({ ...passwordDraft, confirmPassword: e.target.value })} />
                      </label>
                      {passwordError && <p className="formError">{passwordError}</p>}
                      <button className="primary" disabled={saving} onClick={changePassword}>
                        <KeyRound /> {saving ? "Alterando…" : "Salvar nova senha"}
                      </button>
                    </div>
                  )}
                </>
              ) : tab === "sources" ? (
                <>
                  <div className="settingsHeading sourcesHeading">
                    <div>
                      <p className="eyebrow">Exclusivo do administrador</p>
                      <h2>Fontes monitoradas</h2>
                      <p>
                        Adicione, corrija ou pause páginas que alimentam o
                        observatório.
                      </p>
                    </div>
                    <button
                      className="primary"
                      onClick={() =>
                        setSourceDraft({
                          id: 0,
                          name: "",
                          url: "",
                          active: true,
                        })
                      }
                    >
                      <Plus /> Nova fonte
                    </button>
                  </div>
                  <div className="sourceEditor">
                    <label>
                      Nome da fonte
                      <input
                        value={sourceDraft.name}
                        onChange={(e) =>
                          setSourceDraft({
                            ...sourceDraft,
                            name: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      Endereço da página
                      <input
                        value={sourceDraft.url}
                        onChange={(e) =>
                          setSourceDraft({
                            ...sourceDraft,
                            url: e.target.value,
                          })
                        }
                        placeholder="https://..."
                      />
                    </label>
                    {formError && <p className="formError">{formError}</p>}
                    <div>
                      <button className="primary" onClick={saveSource}>
                        {sourceDraft.id
                          ? "Salvar alteração"
                          : "Adicionar página"}
                      </button>
                    </div>
                  </div>
                  <div className="sourceRows">
                    {sources.map((s) => (
                      <article key={s.id} className={s.active ? "" : "paused"}>
                        <button
                          className="sourceToggle"
                          onClick={() => toggleSource(s)}
                        >
                          <i />
                        </button>
                        <div>
                          <strong>{s.name}</strong>
                          <a href={s.url} target="_blank">
                            {s.url}
                            <ExternalLink />
                          </a>
                        </div>
                        <span>{s.active ? "Ativa" : "Pausada"}</span>
                        <button
                          className="rowAction"
                          onClick={() => setSourceDraft(s)}
                        >
                          <Pencil />
                        </button>
                        <button
                          className="rowAction danger"
                          onClick={() => deleteSource(s.id)}
                        >
                          <Trash2 />
                        </button>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="settingsHeading">
                    <p className="eyebrow">Exclusivo do administrador</p>
                    <h2>Usuários e administradores</h2>
                    <p>Consulte contas comuns e conceda novos acessos administrativos.</p>
                  </div>
                  <div className="userEditor">
                    <label>
                      Nome
                      <input
                        value={userDraft.name}
                        onChange={(e) =>
                          setUserDraft({ ...userDraft, name: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      E-mail
                      <input
                        type="email"
                        value={userDraft.email}
                        onChange={(e) =>
                          setUserDraft({ ...userDraft, email: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Senha temporária
                      <input
                        type="password"
                        value={userDraft.password}
                        onChange={(e) =>
                          setUserDraft({
                            ...userDraft,
                            password: e.target.value,
                          })
                        }
                        placeholder="Mínimo 8 caracteres"
                      />
                    </label>
                    <button className="primary" onClick={createUser}>
                      <UserPlus /> Criar administrador
                    </button>
                    {formError && <p className="formError">{formError}</p>}
                  </div>
                  <div className="userRows">
                    {users.map((u) => (
                      <article key={u.id} className={u.active ? "" : "paused"}>
                        <span>
                          {u.name
                            .split(" ")
                            .map((x) => x[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                        <div>
                          <strong>{u.name}</strong>
                          <small>
                            {u.email} · {u.role === "admin" ? "administrador" : "conta comum"}
                            {u.mustChangePassword ? " · troca de senha pendente" : ""}
                          </small>
                        </div>
                        <em>{u.active ? "Ativo" : "Pausado"}</em>
                        <button onClick={() => toggleAdmin(u)}>
                          {u.role === "admin" ? "Remover admin" : "Tornar admin"}
                        </button>
                        <button onClick={() => { setResetTarget(u); setResetPassword(""); setResetError(""); }}>
                          Redefinir senha
                        </button>
                        <button onClick={() => toggleUser(u)}>
                          {u.active ? "Pausar" : "Ativar"}
                        </button>
                      </article>
                    ))}
                  </div>
                  {resetTarget && (
                    <div className="resetPanel">
                      <div>
                        <strong>Nova senha temporária</strong>
                        <small>{resetTarget.name} deverá substituí-la no próximo acesso.</small>
                      </div>
                      <input type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} placeholder="Mínimo 8 caracteres" />
                      <button className="primary" onClick={resetUserPassword}>Salvar e encerrar sessões</button>
                      <button className="secondary" onClick={() => { setResetTarget(null); setResetPassword(""); setResetError(""); }}>Cancelar</button>
                      {resetError && <p className="formError">{resetError}</p>}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
