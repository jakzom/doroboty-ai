import type { Application } from "./model";
import people from "./data/people.json" with { type: "json" };
import { i02Example } from "./i02-example";

// Curated highlights apply only to these exact immutable CV texts.
const highlights = new Map<string, string[]>([
  [
    people.find((person) => person.id === "candidate-anna")!.cv,
    [
      "Rozwój narzędzi dla zespołów operacyjnych w latach 2022–2026.",
      "Badania z 18 użytkownikami i wdrożenie asystenta do obsługi zgłoszeń. W CV podano skrócenie czasu obsługi o 30%.",
      "Wcześniejsze doświadczenie w analizie lejków i eksperymentach A/B.",
    ],
  ],
  [
    people.find((person) => person.id === "candidate-marek")!.cv,
    [
      "Rozwój platformy B2B w latach 2021–2026.",
      "Automatyzacja obsługi zgłoszeń. W CV podano skrócenie czasu odpowiedzi o 25%.",
      "Prowadzenie warsztatów z użytkownikami i praca z zespołem wdrożeniowym.",
    ],
  ],
  [
    i02Example.application.cv,
    ["Usprawnianie procesów obsługi klienta.", "Przygotowywanie instrukcji dla zespołów."],
  ],
]);

function cvExcerpts(cv: string) {
  const segmenter = new Intl.Segmenter("pl", { granularity: "sentence" });
  const excerpts = cv
    .split(/\r?\n/)
    .flatMap((line) =>
      Array.from(segmenter.segment(line), ({ segment }) => segment.trim()).filter(Boolean),
    );
  return [...new Set(excerpts)].slice(0, 3).map((text) => {
    if (text.length <= 180) return text;
    const excerpt = text.slice(0, 179);
    return (excerpt.replace(/\s+\S*$/, "") || excerpt).trimEnd() + "…";
  });
}

export function SubmittedSummary({
  cv,
  profileHeadline,
}: Pick<Application, "cv" | "profileHeadline">) {
  const points = highlights.get(cv) ?? cvExcerpts(cv);
  return (
    <>
      <h3>{profileHeadline ? "Profil i doświadczenie" : "Doświadczenie z CV"}</h3>
      {profileHeadline && <p>{profileHeadline}</p>}
      <ul className="submitted-highlights">
        {points.map((point, index) => (
          <li key={index}>{point}</li>
        ))}
      </ul>
    </>
  );
}
