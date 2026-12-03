import { useId, useRef, useState, type FormEvent } from "react";
import { useConfiguredPostHog } from "@/lib/posthog-logger";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_RECRUITER_RATIONALE_LENGTH,
  ownRecruiterNote,
  nextStages,
  stageLabels,
  type Stage,
  recruiterNoteInputSchema,
  recruiterNoteSteps,
  type Application,
} from "./model";
import { usePrototype } from "./store";

export function I02RecruiterNote({
  application,
  onStageChange,
}: {
  application: Application;
  onStageChange: (stage: Stage, note: string) => Promise<boolean>;
}) {
  const { state, run, issue, blocked } = usePrototype();
  const posthog = useConfiguredPostHog();
  const saved = ownRecruiterNote(state, application);
  const [step, setStep] = useState<string>(saved?.step ?? "");
  const [rationale, setRationale] = useState(saved?.rationale ?? "");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const id = useId();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const availableStages = nextStages[application.stage];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const parsed = recruiterNoteInputSchema.safeParse({ step, rationale });
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setError(fields.step ? "Wybierz kolejny krok." : "Wpisz uzasadnienie od 1 do 1000 znaków.");
      const name = fields.step ? "step" : "rationale";
      (event.currentTarget.elements.namedItem(name) as HTMLElement | null)?.focus();
      return;
    }
    setError("");
    setConfirmed(false);
    busy.current = true;
    setPending(true);
    try {
      if (
        await run({
          type: "save_recruiter_note",
          applicationId: application.id,
          value: parsed.data,
        })
      ) {
        posthog?.capture("recruiter_note_saved", { proposed_step: parsed.data.step });
        setRationale(parsed.data.rationale);
        setConfirmed(true);
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (!availableStages.length) {
    return (
      <section className="i02-note" aria-label="Zakończony proces">
        <h3>Decyzja rekrutera</h3>
        <p>{stageLabels[application.stage]}. Brak kolejnych działań w tym procesie.</p>
        {saved && <p className="record-caption">Twoja zapisana notatka: {saved.rationale}</p>}
      </section>
    );
  }

  return (
    <form className="i02-note" aria-labelledby={`${id}-heading`} noValidate onSubmit={submit}>
      <h3 id={`${id}-heading`}>Notatka rekrutera</h3>
      <p className="record-caption" id={`${id}-help`}>
        Jedno miejsce na Twoje wnioski. Zapisz propozycję kroku i uzasadnienie do późniejszego
        przeglądu. Zapis notatki nie zmienia etapu aplikacji.
      </p>
      <label className="field">
        <span>Kolejny krok</span>
        <select
          className="native-select"
          name="step"
          value={step}
          required
          disabled={pending}
          onChange={(event) => {
            setStep(event.target.value);
            setError("");
            setConfirmed(false);
          }}
        >
          <option value="">Wybierz krok</option>
          {Object.entries(recruiterNoteSteps).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Uzasadnienie</span>
        <Textarea
          name="rationale"
          value={rationale}
          maxLength={MAX_RECRUITER_RATIONALE_LENGTH}
          rows={3}
          readOnly={pending}
          aria-describedby={`${id}-help`}
          placeholder="Co wynika z materiałów? O co warto dopytać?"
          required
          onChange={(event) => {
            setRationale(event.target.value);
            setError("");
            setConfirmed(false);
          }}
        />
      </label>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" variant="outline" disabled={pending}>
          Zapisz notatkę
        </Button>
      </div>
      <p className="record-caption" role="status">
        {confirmed
          ? issue || blocked
            ? "Notatka jest w pamięci. Wyeksportuj dane, aby ją zachować."
            : "Notatka zapisana."
          : ""}
      </p>
      <div className="recruiter-decision">
        <h3>Zmień etap rekrutacji</h3>
        <p className="record-caption">
          To osobna decyzja. Wybrany etap i aktualne uzasadnienie trafią do historii procesu. Możesz
          zmienić etap bez zapisywania propozycji kroku. Notatka jest widoczna w widoku pracodawcy;
          kandydat widzi sam etap.
        </p>
        <div className="record-actions">
          {availableStages.map((stage) => (
            <Button
              key={stage}
              type="button"
              variant={stage === "rejected" ? "outline" : "default"}
              disabled={pending}
              onClick={async () => {
                if (busy.current) return;
                busy.current = true;
                setPending(true);
                setError("");
                try {
                  await onStageChange(stage, rationale.trim());
                } finally {
                  busy.current = false;
                  setPending(false);
                }
              }}
            >
              {stageLabels[stage]}
            </Button>
          ))}
        </div>
      </div>
    </form>
  );
}
