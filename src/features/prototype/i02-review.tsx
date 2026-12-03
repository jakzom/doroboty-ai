import { useLayoutEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Tabs } from "@base-ui/react/tabs";
import { Button } from "@/components/ui/button";
import { JobDescription } from "@/features/jobs/job-description";
import { I02Chat } from "./i02-chat";
import { getI02Sources, i02AnalysisCriteria, type I02Analysis } from "./i02-chat-contract";
import { I02Claims } from "./i02-evidence";
import { hasPreparedI02Review, i02Example } from "./i02-example";
import type { Application } from "./model";

type Criterion = (typeof i02Example.criteria)[number];
type Source = { criterion: Criterion; project?: boolean };
const reviewId = "i02-review";
const reviewLabel = "Przejrzyj doświadczenie z AI";
const explanationTriggerId = "i02-open-criteria";
const chatTriggerId = "i02-open-chat";
const projectId = "i02-project-note";
const answerHeadingId = "i02-answer-heading";
const chatHeadingId = "i02-chat-heading";
const criterionTarget = (criterion: Criterion) => `i02-quote-${criterion.id}`;
const returnTarget = ({ criterion, project }: Source) =>
  `i02-action-${criterion.id}-${project ? "project" : "quote"}`;

export function useI02Review(
  application: Application,
  currentRoleDescription: string | undefined,
  requestAnalysis: () => void,
) {
  const [tab, setTab] = useState("summary");
  const [reviewTab, setReviewTab] = useState("contribution");
  const [open, setOpen] = useState(false);
  const chatSelected = reviewTab === "chat";
  const activeTrigger = chatSelected ? chatTriggerId : explanationTriggerId;
  const panelTitle = chatSelected ? "Czat o aplikacji" : "Przegląd doświadczenia";
  const [source, setSource] = useState<Source | null>(null);
  const [focus, setFocus] = useState<{ id: string; project?: boolean } | null>(null);
  const [question, setQuestion] = useState("");
  const prepared = hasPreparedI02Review(application);
  const analysis = application.experienceAnalysis;
  const criteria = prepared ? i02Example.criteria : i02AnalysisCriteria;
  const roleDescription = analysis ? analysis.roleDescription : currentRoleDescription;
  const materials = prepared
    ? undefined
    : {
        answer: application.answer,
        cv: application.cv,
        jobTitle: application.jobTitle,
        roleDescription,
      };

  useLayoutEffect(() => {
    if (!focus) return;
    const target = document.getElementById(focus.id);
    if (focus.project && target?.parentElement instanceof HTMLDetailsElement)
      target.parentElement.open = true;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: "instant", block: "nearest" });
  }, [focus]);

  function openReview(triggerId: string) {
    setOpen(true);
    setReviewTab(triggerId === chatTriggerId ? "chat" : criteria[0].id);
    setSource(null);
    setFocus({ id: `${reviewId}-collapse` });
  }
  function closeReview() {
    setOpen(false);
    setSource(null);
    setFocus({ id: activeTrigger });
  }
  function viewSource(next: Source) {
    setSource(next);
    setTab("answer");
    setFocus({
      id: next.project ? projectId : criterionTarget(next.criterion),
      project: next.project,
    });
  }
  function returnToReview() {
    if (!source) return;
    setFocus({ id: returnTarget(source) });
    setSource(null);
  }

  const assistance = (
    <section className="recruiter-assistance" aria-labelledby="recruiter-assistance-heading">
      <h2 id="recruiter-assistance-heading">Wsparcie rekrutera</h2>
      <div className="recruiter-assistance-actions">
        {[
          {
            id: explanationTriggerId,
            label: reviewLabel,
            description: "Sprawdź, co kandydat zrobił sam i jakie uzyskał efekty.",
          },
          {
            id: chatTriggerId,
            label: "Zapytaj AI",
            description: "Dopytaj o szczegóły z CV lub odpowiedzi kandydata.",
          },
        ].map(({ id, label, description }) => (
          <div key={id}>
            <Button
              id={id}
              aria-controls={reviewId}
              aria-expanded={open && activeTrigger === id}
              aria-describedby={`${id}-help`}
              variant={id === explanationTriggerId ? "default" : "outline"}
              onClick={() => (open && activeTrigger === id ? closeReview() : openReview(id))}
            >
              {label}
              <ChevronDown className="recruiter-assistance-chevron" aria-hidden="true" />
            </Button>
            <p id={`${id}-help`}>{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
  const answerContent = (
    <I02Answer
      answer={application.answer}
      prepared={prepared}
      source={source}
      onReturn={returnToReview}
    />
  );
  const review = (
    <section
      id={reviewId}
      className="i02-review"
      aria-labelledby={`${reviewId}-heading`}
      hidden={!open}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) closeReview();
      }}
    >
      <h2 className="i02-review-header">
        <Button
          id={`${reviewId}-collapse`}
          className="i02-review-collapse"
          variant="ghost"
          aria-controls={`${reviewId}-body`}
          aria-expanded={open}
          aria-labelledby={`${reviewId}-collapse-label ${reviewId}-heading`}
          aria-describedby={`${reviewId}-source`}
          onClick={closeReview}
        >
          <span className="i02-review-identity">
            <span id={`${reviewId}-heading`}>{panelTitle}</span>
            <span id={`${reviewId}-source`} className="record-caption">
              {chatSelected
                ? "Odpowiedzi AI na podstawie źródeł"
                : prepared
                  ? "Przykład opracowany ręcznie"
                  : "Analiza AI na podstawie źródeł"}
            </span>
          </span>
          <span className="i02-review-collapse-action">
            <span id={`${reviewId}-collapse-label`}>Zwiń</span>
            <ChevronUp aria-hidden="true" />
          </span>
        </Button>
      </h2>
      <Tabs.Root
        id={`${reviewId}-body`}
        className="i02-review-body"
        value={reviewTab}
        orientation="vertical"
        onValueChange={(value) => {
          setReviewTab(String(value));
          setSource(null);
        }}
      >
        <Tabs.List className="i02-review-tabs" aria-label="Przegląd aplikacji" activateOnFocus>
          {criteria.map((criterion) => (
            <Tabs.Tab key={criterion.id} value={criterion.id} render={<Button variant="outline" />}>
              {criterion.label}
            </Tabs.Tab>
          ))}
          <Tabs.Tab value="chat" render={<Button variant="outline" />}>
            Zapytaj AI
          </Tabs.Tab>
        </Tabs.List>
        {prepared &&
          i02Example.criteria.map((criterion) => (
            <Tabs.Panel value={criterion.id} key={criterion.id} className="i02-review-pane">
              <h3>{criterion.label}</h3>
              <p>
                <strong>Wymaganie.</strong> {criterion.requirement}
              </p>
              <blockquote>
                <p className="record-caption">Deklaracja kandydata</p>
                <p>„{criterion.quote}”</p>
              </blockquote>
              <p>
                <strong>Co wynika.</strong> {criterion.interpretation}
              </p>
              <p>
                <strong>Nieustalone.</strong> {criterion.unknown}
              </p>
              <div className="i02-source-actions">
                <Button
                  id={returnTarget({ criterion })}
                  variant="outline"
                  size="sm"
                  onClick={() => viewSource({ criterion })}
                >
                  Pokaż fragment
                </Button>
                {criterion.id === "contribution" && (
                  <Button
                    id={returnTarget({ criterion, project: true })}
                    variant="ghost"
                    size="sm"
                    onClick={() => viewSource({ criterion, project: true })}
                  >
                    Pokaż notatkę projektową
                  </Button>
                )}
              </div>
            </Tabs.Panel>
          ))}
        {!prepared &&
          i02AnalysisCriteria.map((criterion) => (
            <Tabs.Panel value={criterion.id} key={criterion.id} className="i02-review-pane">
              <h3>{criterion.label}</h3>
              <p
                role="status"
                className={analysis?.status === "ready" ? "sr-only" : "record-caption"}
              >
                {analysis?.status === "ready"
                  ? "Analiza zgłoszenia gotowa."
                  : analysis?.status === "failed"
                    ? "Nie udało się przygotować analizy."
                    : analysis?.status === "unavailable"
                      ? "Automatyczna analiza AI jest niedostępna."
                      : "Trwa przygotowanie analizy zgłoszenia…"}
              </p>
              {analysis?.status === "ready" ? (
                <I02AnalysisReading
                  result={analysis.result[criterion.id]}
                  sources={getI02Sources(materials)}
                />
              ) : (
                <p>{criterion.question}</p>
              )}
              <div className="i02-source-actions">
                {(analysis?.status === "failed" || analysis?.status === "unavailable") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      requestAnalysis();
                      setFocus({ id: `${reviewId}-collapse` });
                    }}
                  >
                    Ponów analizę
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTab("answer");
                    setFocus({ id: answerHeadingId });
                  }}
                >
                  Przejdź do odpowiedzi
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuestion(criterion.question);
                    setReviewTab("chat");
                    setFocus({ id: chatHeadingId });
                  }}
                >
                  {analysis?.status === "ready" ? "Dopytaj w czacie" : "Użyj pytania w czacie"}
                </Button>
              </div>
            </Tabs.Panel>
          ))}
        <Tabs.Panel value="chat" className="i02-review-pane" keepMounted>
          <I02Chat
            active={open && chatSelected}
            applicationId={application.id}
            materials={materials}
            question={question}
            setQuestion={setQuestion}
            headingId={chatHeadingId}
          />
        </Tabs.Panel>
      </Tabs.Root>
    </section>
  );
  const roleContext = (
    <div className="record-role-context">
      {roleDescription && <JobDescription description={roleDescription} />}
      {!roleDescription && !prepared && <p>Brak zapisanego opisu stanowiska dla tej aplikacji.</p>}
      {prepared && (
        <>
          <h3>Wymagania roli</h3>
          <ul>
            {i02Example.criteria.map((criterion) => (
              <li key={criterion.id}>{criterion.requirement}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
  return {
    assistance,
    answerContent,
    review,
    roleContext,
    activeSection: tab,
    onSectionChange: setTab,
  };
}

function I02AnalysisReading({
  result: { requirement, claims, unknown },
  sources,
}: {
  result: I02Analysis[keyof I02Analysis];
  sources: ReturnType<typeof getI02Sources>;
}) {
  return (
    <>
      {requirement && (
        <p>
          <strong>Wymaganie z oferty.</strong> „{requirement}”
        </p>
      )}
      {claims.length ? (
        <I02Claims claims={claims} sources={sources} label="Co wynika." />
      ) : (
        <p>
          <strong>Co wynika.</strong> Z dostępnych materiałów nie można wyciągnąć wniosku.
        </p>
      )}
      <p>
        <strong>Nieustalone.</strong>{" "}
        {unknown || "Nie wskazano dodatkowych braków w tym kryterium."}
      </p>
    </>
  );
}

function I02Answer({
  answer,
  prepared,
  source,
  onReturn,
}: {
  answer: string;
  prepared: boolean;
  source: Source | null;
  onReturn: () => void;
}) {
  return (
    <div className="i02-answer">
      <div className="i02-answer-heading">
        <h3 id={answerHeadingId} tabIndex={-1}>
          Dlaczego pasujesz do tej roli?
        </h3>
      </div>
      {answer.split("\n\n").map((paragraph, index) => {
        const quote = source && !source.project ? source.criterion.quote : null;
        const start = quote ? paragraph.indexOf(quote) : -1;
        return quote && start >= 0 && source ? (
          <div key={index}>
            <p>
              {paragraph.slice(0, start)}
              <mark id={criterionTarget(source.criterion)} tabIndex={-1}>
                {quote}
              </mark>
              {paragraph.slice(start + quote.length)}
            </p>
            <Button className="i02-return" variant="outline" size="sm" onClick={onReturn}>
              Wróć do przeglądu
            </Button>
          </div>
        ) : (
          <p key={index}>{paragraph}</p>
        );
      })}
      {prepared && (
        <details className="i02-project">
          <summary id={projectId}>
            Notatka projektowa <span className="record-caption">· fikcyjny materiał</span>
          </summary>
          <p>{i02Example.projectNote}</p>
          {source?.project && (
            <Button className="i02-return" variant="outline" size="sm" onClick={onReturn}>
              Wróć do przeglądu
            </Button>
          )}
        </details>
      )}
    </div>
  );
}
