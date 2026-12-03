import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { CheckCircle2, FileText, Search } from "lucide-react";
import { ConfettiBurst, type ConfettiOrigin } from "@/components/confetti-burst";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { JobCard } from "@/features/jobs/job-card";
import { ApplicationOfferPreview } from "@/features/jobs/application-offer-preview";
import { usePrototype } from "./store";
import {
  currentPerson,
  publishedJobs,
  stageLabels,
  MIN_APPLICATION_ANSWER_LENGTH,
  type Application,
} from "./model";
import { PageTitle, Empty, NotFound, Notice } from "./shell";
import { CvAttachment } from "./cv-attachment";
import { MatchScore } from "./match-score";
import { isI02Application } from "./i02-example";
import { legacyExample } from "./scenario-upgrade";
import { RecruitingApplication } from "./recruiting-application";
import { CandidateApplication } from "./candidate-application";
import { useConfiguredPostHog, usePrototypeLogs } from "@/lib/posthog-logger";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function PersonPicker() {
  const { state, run } = usePrototype();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const audience = params.get("audience");
  const people =
    audience === "candidate" || audience === "employer"
      ? state.people.filter((person) => person.role === audience)
      : state.people;
  const safeNext = next && /^\/(?!\/)/.test(next) && !next.startsWith("/auth") ? next : null;
  return (
    <section className="prototype-section max-w-4xl">
      <h1>Wybierz osobę</h1>
      <p className="mt-4 mb-8 text-muted-foreground">
        Wybierz profil, z którego chcesz korzystać w prototypie. Hasło nie jest potrzebne.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        {people.map((person) => (
          <article key={person.id} className="prototype-panel">
            <h2 className="text-xl">{person.name}</h2>
            <p className="my-4 text-muted-foreground">{person.headline}</p>
            <Button
              variant="outline"
              onClick={async () => {
                await run({ type: "select_person", id: person.id });
                navigate(
                  person.role === "candidate"
                    ? (safeNext ?? "/app")
                    : person.role === "employer"
                      ? (safeNext ?? "/app/oferty")
                      : "/app/case",
                );
              }}
            >
              Wejdź jako {person.name}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
export function RequireRole({
  role,
  children,
}: {
  role?: "candidate" | "employer" | "operator";
  children: ReactNode;
}) {
  const { state } = usePrototype();
  const person = currentPerson(state);
  if (!person) return <PersonPicker />;
  if (role && person.role !== role)
    return (
      <Empty>
        <p className="mb-4">
          Ten widok jest dostępny dla{" "}
          {role === "candidate" ? "kandydata" : role === "employer" ? "pracodawcy" : "prowadzącego"}
          .
        </p>
        <Link className={buttonVariants({ variant: "outline" })} to="/auth/sign-in">
          Zmień osobę
        </Link>
      </Empty>
    );
  return children;
}
export function WorkspaceHome() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  if (person.role === "operator") return <Navigate to="/app/case" replace />;
  const candidate = person.role === "candidate";
  const applications = state.applications.filter((a) =>
    candidate ? a.candidateId === person.id : a.companyId === person.companyId,
  );
  return (
    <>
      <PageTitle>Witaj, {person.name.split(" ")[0]}</PageTitle>
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          ["Aplikacje", applications.length],
          [
            candidate ? "Zapisane oferty" : "Twoje oferty",
            candidate
              ? state.saved.filter((x) => x.candidateId === person.id).length
              : state.jobs.filter((x) => x.companyId === person.companyId).length,
          ],
          [
            "W trakcie procesu",
            applications.filter((x) => !["rejected", "withdrawn", "hired"].includes(x.stage))
              .length,
          ],
        ].map(([label, value]) => (
          <div className="prototype-panel" key={label}>
            <p className="text-muted-foreground">{label}</p>
            <strong className="mt-3 block text-3xl">{value}</strong>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className={buttonVariants()} to={candidate ? "/oferty" : "/app/kandydaci"}>
          {candidate ? "Przeglądaj oferty" : "Przejrzyj kandydatów"}
        </Link>
        <Link
          className={buttonVariants({ variant: "outline" })}
          to={candidate ? "/app/profil" : "/app/oferty"}
        >
          {candidate ? "Edytuj profil" : "Zarządzaj ofertami"}
        </Link>
      </div>
    </>
  );
}
export function ProfilePage({ preview = false }: { preview?: boolean }) {
  const { state, run } = usePrototype();
  const posthog = useConfiguredPostHog();
  const person = currentPerson(state)!;
  const [message, setMessage] = useState("");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const data = new FormData(e.currentTarget);
    if (
      await run({
        type: "profile",
        value: {
          name: String(data.get("name")),
          headline: String(data.get("headline")),
          bio: String(data.get("bio")),
          location: String(data.get("location")),
        },
      })
    ) {
      posthog?.capture("profile_saved");
      setMessage("Profil został zapisany.");
    }
  }
  return (
    <>
      <PageTitle
        action={
          <Link
            to={preview ? "/app/profil" : "/app/profil/podglad"}
            className={buttonVariants({ variant: "outline" })}
          >
            {preview ? "Edytuj profil" : "Podgląd profilu"}
          </Link>
        }
      >
        {preview ? person.name : "Twój profil"}
      </PageTitle>
      {preview ? (
        <div className="prototype-panel space-y-4">
          <h2>{person.headline}</h2>
          <p>{person.location}</p>
          <p>{person.bio}</p>
        </div>
      ) : (
        <form onSubmit={save} className="prototype-panel prototype-form">
          <Field label="Imię i nazwisko">
            <Input name="name" required maxLength={200} defaultValue={person.name} />
          </Field>
          <Field label="Nagłówek zawodowy">
            <Input name="headline" required maxLength={200} defaultValue={person.headline} />
          </Field>
          <Field label="Lokalizacja">
            <Input name="location" required maxLength={200} defaultValue={person.location} />
          </Field>
          <Field label="O mnie">
            <Textarea name="bio" maxLength={12000} defaultValue={person.bio} />
          </Field>
          <Button type="submit">Zapisz profil</Button>
          {message && <p role="status">{message}</p>}
        </form>
      )}
      <section className="prototype-panel mt-6">
        <h2 className="mb-4 flex items-center gap-2">
          <FileText className="size-5" />
          CV
        </h2>
        <CvAttachment candidateId={person.id} fallbackText={person.cv} />
      </section>
    </>
  );
}
export function SavedPage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const jobs = publishedJobs(state).filter((job) =>
    state.saved.some((x) => x.candidateId === person.id && x.jobId === job.id),
  );
  return (
    <>
      <PageTitle>Zapisane oferty</PageTitle>
      {jobs.length ? (
        jobs.map((job) => <JobCard key={job.id} job={job} saved />)
      ) : (
        <Empty>
          <p className="mb-4">Nie masz jeszcze zapisanych ofert.</p>
          <Link className={buttonVariants({ variant: "outline" })} to="/oferty">
            Przeglądaj oferty
          </Link>
        </Empty>
      )}
    </>
  );
}
export function ApplyPage() {
  const { slug } = useParams();
  const { state, run } = usePrototype();
  const posthog = useConfiguredPostHog();
  const logs = usePrototypeLogs();
  const person = currentPerson(state)!;
  const navigate = useNavigate();
  const job = publishedJobs(state).find((x) => x.slug === slug);
  const draft = state.drafts.find((x) => x.jobId === job?.id && x.candidateId === person.id);
  const notes = draft?.notes ?? "";
  const generated = draft?.generated ?? "";
  const [answer, setAnswer] = useState(draft?.answer ?? "");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [attempted, setAttempted] = useState(false);
  const answerInput = useRef<HTMLTextAreaElement>(null);
  const sendButton = useRef<HTMLButtonElement>(null);
  const submittedOnce = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [confettiOrigin, setConfettiOrigin] = useState<ConfettiOrigin | null>(null);
  useEffect(() => {
    if (!submitted) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const timeout = window.setTimeout(() => navigate("/app/aplikacje?wyslano=1"), delay);
    return () => window.clearTimeout(timeout);
  }, [submitted, navigate]);
  const answerLength = answer.trim().length;
  const answerInvalid = attempted && answerLength < MIN_APPLICATION_ANSWER_LENGTH;
  const consentInvalid = attempted && !consent;
  if (!job) return <NotFound />;
  const existing = state.applications.find(
    (x) => x.jobId === job.id && x.candidateId === person.id,
  );
  if (existing && !submitted)
    return (
      <section className="prototype-section">
        <Notice>Aplikacja na tę ofertę została już wysłana.</Notice>
        <Link to={`/app/aplikacje/${existing.id}`} className={buttonVariants()}>
          Zobacz aplikację
        </Link>
      </section>
    );
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (submittedOnce.current) return;
    setAttempted(true);
    if (answerLength < MIN_APPLICATION_ANSWER_LENGTH) {
      answerInput.current?.focus();
      return;
    }
    if (!consent) {
      document.getElementById("application-consent")?.focus();
      return;
    }
    submittedOnce.current = true;
    if (await run({ type: "submit", jobId: job!.id, notes, generated, answer, consent })) {
      posthog?.capture("application_submitted", {
        job_category: job!.category,
        remote_status: job!.remoteStatus,
      });
      logs.info("application submitted", {
        workflow: "application_submission",
        job_category: job!.category,
        remote_status: job!.remoteStatus,
      });
      setSubmitted(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const rect = sendButton.current?.getBoundingClientRect();
        if (rect)
          setConfettiOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    } else {
      submittedOnce.current = false;
    }
  }
  return (
    <section className="pp-container application-page">
      <BackLink to={`/oferty/${job.slug}`}>Wróć do oferty</BackLink>
      <header className="application-header">
        <h1>Aplikuj na ofertę</h1>
        <p>Sprawdź ofertę i opowiedz, dlaczego pasujesz do tej roli.</p>
      </header>
      <div className="application-layout">
        <ApplicationOfferPreview job={job} />
        <form
          noValidate
          onSubmit={submit}
          className="record-sheet application-form"
          aria-labelledby="application-form-title"
        >
          <header className="application-form-intro">
            <h2 id="application-form-title">Twoja aplikacja</h2>
            <p>
              Aplikujesz jako <strong>{person.name}</strong>.
            </p>
          </header>
          <section className="application-form-section" aria-labelledby="application-cv-title">
            <h3 id="application-cv-title">Twoje CV</h3>
            <p className="application-help">Do aplikacji dołączymy CV z Twojego profilu.</p>
            <CvAttachment
              candidateId={person.id}
              fallbackText={person.cv}
              layout="row"
              contextLabel="CV z Twojego profilu"
            />
          </section>
          <section
            className="application-form-section application-answer"
            aria-label="Odpowiedź do aplikacji"
          >
            <Field label="Dlaczego pasujesz do tej roli?">
              <Textarea
                disabled={submitted}
                ref={answerInput}
                required
                minLength={MIN_APPLICATION_ANSWER_LENGTH}
                maxLength={12000}
                aria-invalid={answerInvalid || undefined}
                aria-describedby="application-answer-help"
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  setConsent(false);
                }}
              />
            </Field>
            <p
              id="application-answer-help"
              role={answerInvalid ? "alert" : undefined}
              className={answerInvalid ? "error-message" : "text-sm text-muted-foreground"}
            >
              {answerInvalid
                ? `Odpowiedź jest za krótka. Wpisz co najmniej ${MIN_APPLICATION_ANSWER_LENGTH} znaków (obecnie: ${answerLength}).`
                : `Minimum ${MIN_APPLICATION_ANSWER_LENGTH} znaków. Obecnie: ${answerLength}.`}
            </p>
          </section>
          <div className="application-form-section application-submit">
            <label className="application-consent">
              <Checkbox
                id="application-consent"
                disabled={submitted}
                checked={consent}
                onCheckedChange={(v) => setConsent(v)}
                aria-invalid={consentInvalid || undefined}
                aria-describedby={
                  consentInvalid
                    ? "application-consent-error application-ai-help"
                    : "application-ai-help"
                }
                aria-label="Zatwierdzam treść i przesłanie aplikacji"
              />
              <span>
                Zatwierdzam treść aplikacji i przesłanie profilu oraz przykładowego CV pracodawcy.
              </span>
            </label>
            {consentInvalid && (
              <p id="application-consent-error" className="error-message" role="alert">
                Zatwierdź treść aplikacji i jej przesłanie pracodawcy.
              </p>
            )}
            <div className="application-actions">
              <Button
                ref={sendButton}
                type="submit"
                disabled={submitted}
                className="application-send"
              >
                {submitted && <CheckCircle2 aria-hidden="true" />}
                {submitted ? "Wysłano!" : "Wyślij aplikację"}
              </Button>
              <Button
                type="button"
                disabled={submitted}
                variant="outline"
                onClick={async () => {
                  setMessage("");
                  if (await run({ type: "draft", jobId: job.id, notes, generated, answer })) {
                    posthog?.capture("application_draft_saved", { job_category: job.category });
                    setMessage("Szkic został zapisany.");
                  }
                }}
              >
                Zapisz szkic
              </Button>
            </div>
            <p
              role="status"
              className={submitted || !message ? "sr-only" : "application-save-status"}
            >
              {submitted ? "Wysłano aplikację. Otwieramy listę Twoich aplikacji." : message}
            </p>
            <p className="application-help" id="application-ai-help">
              Jeśli analiza AI jest włączona, po wysłaniu odpowiedź, przykładowe CV i opis
              stanowiska trafią do OpenAI. Używaj wyłącznie fikcyjnych danych.
            </p>
          </div>
        </form>
      </div>
      <ConfettiBurst origin={confettiOrigin} />
    </section>
  );
}
export function ApplicationsPage({ employer = false }: { employer?: boolean }) {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const jobs = employer
    ? state.jobs
        .filter((job) => job.companyId === person.companyId)
        .sort((a, b) => a.title.localeCompare(b.title, "pl"))
    : [];
  const titles = new Set<string>();
  const repeatedTitles = new Set<string>();
  for (const job of jobs) {
    if (titles.has(job.title)) repeatedTitles.add(job.title);
    titles.add(job.title);
  }
  const offerLabel = (job: (typeof jobs)[number]) =>
    repeatedTitles.has(job.title) ? `${job.title} · ${job.slug}` : job.title;
  const selectedJob = jobs.find((job) => job.id === params.get("oferta"));
  const alphabetical = params.get("sort") === "az";
  const search = query.trim().toLocaleLowerCase("pl");
  const applications = state.applications.filter((application) =>
    employer ? application.companyId === person.companyId : application.candidateId === person.id,
  );
  const byJob = new Map<string, Application[]>();
  for (const application of applications) {
    const group = byJob.get(application.jobId);
    if (group) group.push(application);
    else byJob.set(application.jobId, [application]);
  }
  function changeFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  const matchesSearch = (a: Application) =>
    `${a.candidateName} ${a.jobTitle}`.toLocaleLowerCase("pl").includes(search);
  const groups = (selectedJob ? [selectedJob] : jobs)
    .map((job) => {
      const rows = (byJob.get(job.id) ?? []).filter(
        (a) => matchesSearch(a) || job.title.toLocaleLowerCase("pl").includes(search),
      );
      rows.sort((a, b) =>
        alphabetical
          ? a.candidateName.localeCompare(b.candidateName, "pl")
          : Date.parse(b.events[0].at) - Date.parse(a.events[0].at),
      );
      return { job, rows };
    })
    .filter(({ rows }) => rows.length);
  const visibleApplications = applications.filter(matchesSearch);
  function applicationCard(a: Application, groupTitle?: string) {
    const listSearch = employer && (selectedJob || alphabetical) ? `?${params}` : "";
    return (
      <article className="prototype-panel" key={a.id}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              className="break-words text-xl font-semibold text-[var(--gui-link)]"
              to={`${employer ? "/app/kandydaci" : "/app/aplikacje"}/${a.id}${listSearch}`}
            >
              {employer ? a.candidateName : a.jobTitle}
              {employer && isI02Application(a) && <span className="sr-only"> · {a.jobTitle}</span>}
            </Link>
            {(!employer || groupTitle !== a.jobTitle) && (
              <p className="mt-2 break-words text-muted-foreground">
                {employer ? a.jobTitle : state.companies.find((x) => x.id === a.companyId)?.name}
              </p>
            )}
            <p className="mt-2">{stageLabels[a.stage]}</p>
          </div>
          <MatchScore score={a.score} />
        </div>
        {employer && <p className="mt-4 break-words text-muted-foreground">{a.summary}</p>}
      </article>
    );
  }
  return (
    <>
      <PageTitle>{employer ? "Kandydaci" : "Moje aplikacje"}</PageTitle>
      {params.has("wyslano") && (
        <Notice>
          <CheckCircle2 className="inline size-5" /> Aplikacja została wysłana.
        </Notice>
      )}
      <p className="record-caption mb-5">
        Match Score to przygotowany wynik scenariusza. Pomaga porównać przykłady; nie jest oceną
        kompetencji ani rekomendacją zatrudnienia.
      </p>
      <div
        className={employer ? "candidate-list-filters" : undefined}
        role={employer ? "group" : undefined}
        aria-label={employer ? "Filtry kandydatów" : undefined}
      >
        {employer && (
          <Field label="Oferta pracy">
            <select
              className="native-select"
              value={selectedJob?.id ?? ""}
              onChange={(e) => changeFilter("oferta", e.target.value)}
            >
              <option value="">Wszystkie oferty</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {offerLabel(job)} ({byJob.get(job.id)?.length ?? 0})
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label={employer ? "Wyszukaj" : "Szukaj oferty"}>
          <span className={employer ? "candidate-search-control" : undefined}>
            {employer && <Search size={18} aria-hidden="true" />}
            <Input
              placeholder={employer ? "Imię, nazwisko lub oferta" : undefined}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </span>
        </Field>
        {employer && (
          <Field label="Sortuj zgłoszenia">
            <select
              className="native-select"
              value={alphabetical ? "az" : ""}
              onChange={(e) => changeFilter("sort", e.target.value)}
            >
              <option value="">Od najnowszych</option>
              <option value="az">Alfabetycznie (A–Z)</option>
            </select>
          </Field>
        )}
      </div>
      {employer ? (
        <div className="mt-6 space-y-8">
          {groups.map(({ job, rows }) => (
            <section key={job.id} aria-labelledby={`offer-group-${job.id}`} className="space-y-3">
              <h2 id={`offer-group-${job.id}`} className="break-words text-xl font-semibold">
                {offerLabel(job)}{" "}
                <span className="text-sm text-muted-foreground">({rows.length})</span>
              </h2>
              {rows.map((a) => applicationCard(a, job.title))}
            </section>
          ))}
          {!groups.length && (
            <Empty>
              {search
                ? "Brak zgłoszeń pasujących do wyszukiwania."
                : selectedJob
                  ? "Na tę ofertę nie wpłynęły jeszcze zgłoszenia."
                  : "Nie masz jeszcze zgłoszeń."}
            </Empty>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visibleApplications.length ? (
            visibleApplications.map((a) => applicationCard(a))
          ) : (
            <Empty>Brak aplikacji spełniających kryteria.</Empty>
          )}
        </div>
      )}
    </>
  );
}
export function ApplicationDetail({ employer = false }: { employer?: boolean }) {
  const { id } = useParams();
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const application = state.applications.find(
    (x) =>
      x.id === id && (employer ? x.companyId === person.companyId : x.candidateId === person.id),
  );
  if (!application && id === "application-i02") {
    const example = legacyExample();
    const replacement = state.applications.find(
      (item) =>
        item.candidateId === example.candidateId &&
        item.jobId === example.jobId &&
        (employer ? item.companyId === person.companyId : item.candidateId === person.id),
    );
    if (replacement)
      return (
        <Navigate
          replace
          to={`${employer ? "/app/kandydaci" : "/app/aplikacje"}/${replacement.id}`}
        />
      );
  }
  if (!application) return <NotFound />;
  if (employer)
    return (
      <RecruitingApplication key={`${person.id}:${application.id}`} application={application} />
    );
  return <CandidateApplication key={application.id} application={application} />;
}
