import type { ReactNode, Ref } from "react";
import { useLocation } from "react-router";
import { BackLink } from "@/components/back-link";
import { ProcessTimeline } from "@/components/process-timeline";
import { RecordSheet } from "@/components/record-sheet";
import { CvAttachment } from "./cv-attachment";
import { SubmittedSummary } from "./submitted-summary";
import { MatchScore } from "./match-score";
import { stageLabels, type Application, type Stage } from "./model";

type RecordEvent = { stage: Stage; at: string; note?: string };
const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Role controllers authorize the record and project the history before rendering. */
export function ApplicationRecord({
  application,
  companyName,
  audience,
  history,
  statusRef,
  children,
  footer,
  answerContent,
  review,
  assistance,
  roleContext,
  activeSection,
  onSectionChange,
}: {
  application: Pick<
    Application,
    | "id"
    | "jobId"
    | "companyId"
    | "candidateId"
    | "candidateName"
    | "profileHeadline"
    | "jobTitle"
    | "stage"
    | "answer"
    | "cv"
    | "score"
    | "summary"
  >;
  companyName: string;
  audience: "candidate" | "employer";
  history: RecordEvent[];
  statusRef?: Ref<HTMLSpanElement>;
  children?: ReactNode;
  footer?: ReactNode;
  answerContent?: ReactNode;
  roleContext?: ReactNode;
  review?: ReactNode;
  assistance?: ReactNode;
  activeSection?: string;
  onSectionChange?: (value: string) => void;
}) {
  const { search } = useLocation();
  const candidate = audience === "candidate";
  const title = candidate ? application.jobTitle : application.candidateName;
  const context = candidate ? application.candidateName : application.jobTitle;
  const submitted = history[0];
  return (
    <article className="recruiting-record">
      <header className="recruiting-header">
        <nav aria-label="Ścieżka nawigacji" className="record-breadcrumb">
          <BackLink to={candidate ? "/app/aplikacje" : `/app/kandydaci${search}`}>
            {candidate ? "Moje aplikacje" : "Kandydaci"}
          </BackLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>
        <h1>{title}</h1>
        <div className="record-meta">
          <span>
            {context} · {companyName}
          </span>
          <span className="record-stage" tabIndex={-1} ref={statusRef}>
            {stageLabels[application.stage]}
          </span>
          <MatchScore score={application.score} />
          {submitted && (
            <span>
              Złożona:{" "}
              <time dateTime={submitted.at}>{dateFormat.format(new Date(submitted.at))}</time>
            </span>
          )}
        </div>
      </header>
      <div className="recruiting-layout">
        <RecordSheet
          label={candidate ? "Twoja wysłana aplikacja" : "Przesłana aplikacja"}
          showHeading={!candidate}
          sections={[
            ...(!candidate
              ? [
                  {
                    value: "summary",
                    label: "Podsumowanie",
                    content: (
                      <SubmittedSummary
                        cv={application.cv}
                        profileHeadline={application.profileHeadline}
                      />
                    ),
                  },
                ]
              : []),
            {
              value: "answer",
              label: "Odpowiedź",
              content: answerContent ?? (
                <>
                  <h3>Przesłana aplikacja</h3>
                  <p>{application.answer}</p>
                </>
              ),
            },
            {
              value: "cv",
              label: "CV",
              content: (
                <>
                  <h3>CV z momentu aplikowania</h3>
                  <CvAttachment
                    candidateId={application.candidateId}
                    fallbackText={application.cv}
                    layout="row"
                    preview
                  />
                </>
              ),
            },
            ...(!candidate
              ? [{ value: "role", label: "Opis stanowiska", content: roleContext }]
              : []),
          ]}
          footer={footer}
          tools={
            assistance ? (
              <>
                {assistance}
                {review}
              </>
            ) : undefined
          }
          activeSection={activeSection}
          onSectionChange={onSectionChange}
        >
          {children}
        </RecordSheet>
        <aside
          className="recruiting-margin"
          aria-label={candidate ? "Historia i podsumowanie" : "Historia rekrutacji"}
        >
          <section aria-labelledby="process-heading">
            <h2 id="process-heading">Historia procesu</h2>
            <ProcessTimeline
              items={history.map((event, index) => ({
                id: `${index}-${event.at}`,
                title: stageLabels[event.stage],
                dateTime: event.at,
                content: event.note || undefined,
              }))}
            />
          </section>
          {candidate && (
            <section className="record-summary" aria-labelledby="summary-heading">
              <h2 id="summary-heading">Podsumowanie</h2>
              <p>{application.summary}</p>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
