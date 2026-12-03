import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  Menu,
  ArrowUpRight,
  X,
  BriefcaseBusiness,
  UserRound,
  Bookmark,
  FileText,
  Users,
  Building2,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { BrandMark } from "@/features/public/brand-mark";
import { Button, buttonVariants } from "@/components/ui/button";
import { currentPerson } from "./model";
import { usePrototype } from "./store";
const navigation = [
  { to: "/oferty", label: "Oferty" },
  { to: "/metodologia", label: "O DoRoboty.ai" },
];
const panelNavigation = [
  {
    audience: "employer",
    to: "/auth/sign-in?audience=employer&next=/app/oferty",
    label: "Panel rekrutera",
  },
  {
    audience: "candidate",
    to: "/auth/sign-in?audience=candidate&next=/app/aplikacje",
    label: "Panel aplikanta",
  },
] as const;

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="prototype-notice">
      {children}
    </div>
  );
}
export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="page-heading">
      <h1>{children}</h1>
      {action}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="prototype-panel">{children}</div>;
}
export function NotFound() {
  return (
    <section className="prototype-section">
      <h1>Nie znaleziono strony</h1>
      <p className="my-5">Ten adres nie prowadzi do dostępnej oferty lub aplikacji.</p>
      <Link className={buttonVariants()} to="/oferty">
        Wróć do ofert
      </Link>
    </section>
  );
}
const candidateNav = [
  ["/app", "Przegląd", LayoutDashboard],
  ["/app/profil", "Profil", UserRound],
  ["/app/zapisane", "Zapisane oferty", Bookmark],
  ["/app/aplikacje", "Moje aplikacje", FileText],
] as const;
const employerNav = [
  ["/app", "Przegląd", LayoutDashboard],
  ["/app/oferty", "Moje oferty", BriefcaseBusiness],
  ["/app/kandydaci", "Kandydaci", Users],
  ["/app/organizacja", "Organizacja", Building2],
] as const;
export function Shell() {
  const { state, issue, error, clearError } = usePrototype();
  const person = currentPerson(state);
  const { pathname, search } = useLocation();
  const workspace = pathname.startsWith("/app") && person;
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const [headerAt, setHeaderAt] = useState<string | null>(null);
  const headerRoute = pathname + search;
  const headerOpen = headerAt === headerRoute;
  const headerToggle = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      clearError();
      main.current?.focus();
      window.scrollTo(0, 0);
      lastPath.current = pathname;
    }
  }, [pathname, clearError]);
  const nav =
    person?.role === "employer"
      ? employerNav
      : person?.role === "operator"
        ? [["/app/case", "Materiały case study", FileText] as const]
        : candidateNav;
  const content = (
    <>
      <>
        {issue && (
          <Notice>
            {issue}{" "}
            <Link className="underline" to="/app/settings">
              Ustawienia danych
            </Link>
          </Notice>
        )}
      </>
      {error && (
        <p className="prototype-error" role="alert">
          {error}
        </p>
      )}
      <div key={`${state.activePersonId}:${pathname}`}>
        <Outlet />
      </div>
    </>
  );
  return (
    <div className="prototype-shell min-h-dvh bg-background text-foreground">
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Przejdź do treści
      </a>
      <header className="site-header">
        <nav
          aria-label="Główna nawigacja"
          className={`orbital-container site-bar site-links ${headerOpen ? "site-menu-open" : ""}`}
          onClick={(event) => {
            if ((event.target as Element).closest("a")) {
              setMenuAt(null);
              setHeaderAt(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && headerOpen) {
              setHeaderAt(null);
              headerToggle.current?.focus();
            }
          }}
        >
          <div className="site-primary-links">
            <Link to="/" aria-label="DoRoboty.ai — strona główna" className="brand">
              <BrandMark />
            </Link>
            <Button
              ref={headerToggle}
              className="site-menu-toggle"
              variant="outline"
              aria-label={headerOpen ? "Zamknij menu główne" : "Otwórz menu główne"}
              aria-expanded={headerOpen}
              aria-controls="site-public-links site-panel-links"
              onClick={() => setHeaderAt(headerOpen ? null : headerRoute)}
            >
              {headerOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />} Menu
            </Button>
            <div id="site-public-links" className="site-public-links">
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={
                    pathname === item.to || pathname.startsWith(item.to + "/") ? "page" : undefined
                  }
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div id="site-panel-links" className="site-panel-links">
            {panelNavigation.map((item) => (
              <Link
                key={item.audience}
                to={item.to}
                aria-current={
                  (
                    workspace
                      ? person.role === item.audience
                      : pathname === "/auth/sign-in" &&
                        new URLSearchParams(search).get("audience") === item.audience
                  )
                    ? "page"
                    : undefined
                }
              >
                {item.label}
              </Link>
            ))}
            <Link
              className="add-offer"
              to={
                person?.role === "employer"
                  ? "/app/oferty/nowa"
                  : "/auth/sign-in?audience=employer&next=/app/oferty/nowa"
              }
            >
              Dodaj ofertę <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>
      {workspace ? (
        <div className="app-frame">
          <aside
            className={`sidebar ${menuAt === pathname ? "sidebar-open" : ""}`}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMenuAt(null);
            }}
          >
            <div className="sidebar-content">
              <div className="workspace-label">
                <span className="workspace-avatar">{person.name[0]}</span>
                <div>
                  <strong>{person.name}</strong>
                  <span>{person.headline}</span>
                </div>
              </div>
              <nav id="workspace-nav" aria-label="Panel użytkownika">
                {nav.map(([to, label, Icon]) => (
                  <NavLink
                    end={to === "/app"}
                    key={to}
                    to={to}
                    onClick={() => setMenuAt(null)}
                    className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}
                  >
                    <Icon className="size-4" />
                    {label}
                  </NavLink>
                ))}
                <NavLink
                  to="/app/settings"
                  onClick={() => setMenuAt(null)}
                  className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}
                >
                  <Settings className="size-4" />
                  Ustawienia
                </NavLink>
                <Link className="nav-link" to="/oferty">
                  Wszystkie oferty
                </Link>
                <Link className="nav-link" to="/auth/sign-in">
                  Zmień osobę
                </Link>
              </nav>
            </div>
          </aside>
          <div className="workspace">
            <div className="topbar">
              <div className="workspace-context">
                <Button
                  className="workspace-menu-toggle"
                  aria-label={menuAt === pathname ? "Zamknij menu" : "Otwórz menu"}
                  aria-expanded={menuAt === pathname}
                  aria-controls="workspace-nav"
                  variant="ghost"
                  size="icon"
                  onClick={() => setMenuAt(menuAt === pathname ? null : pathname)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setMenuAt(null);
                  }}
                >
                  {menuAt === pathname ? <X /> : <Menu />}
                </Button>
                <span className="workspace-role">
                  {person.role === "candidate"
                    ? "Strefa kandydata"
                    : person.role === "employer"
                      ? "Strefa pracodawcy"
                      : "Case study"}
                </span>
              </div>
              <Link to="/auth/sign-in">{person.name}</Link>
            </div>
            <main id="main" ref={main} tabIndex={-1} className="main-content outline-none">
              {content}
            </main>
          </div>
        </div>
      ) : (
        <>
          <main id="main" ref={main} tabIndex={-1} className="outline-none">
            {content}
          </main>
          <footer className="site-footer">
            <div className="orbital-container site-footer-content">
              <div>
                <p>
                  <BrandMark />
                </p>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  Praca dla ludzi, którzy potrafią z AI zbudować coś wartościowego — nie tylko
                  wpisać je do CV.
                </p>
              </div>
            </div>
            <div className="site-footer-bottom">
              <div className="orbital-container">© {new Date().getFullYear()} DoRoboty.ai</div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
