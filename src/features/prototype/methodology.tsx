import { Link } from "react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { OrbitalArt } from "@/components/orbital-art";
import { buttonVariants } from "@/components/ui/button";
import { currentPerson } from "./model";
import { usePrototype } from "./store";

const categories = [
  {
    id: "build",
    label: "Build",
    title: "Tworzysz rozwiązania AI",
    description: "Budujesz modele, integracje, narzędzia i produkty, z których korzystają inni.",
  },
  {
    id: "apply",
    label: "Apply",
    title: "Wykorzystujesz AI w swojej pracy",
    description:
      "Łączysz swoją specjalizację z AI w projektowaniu, marketingu, analizie czy operacjach.",
  },
  {
    id: "lead",
    label: "Lead",
    title: "Prowadzisz ludzi i zmianę",
    description:
      "Wyznaczasz kierunek, rozwijasz zespoły i odpowiadasz za wdrażanie AI w organizacji.",
  },
] as const;

const candidateBenefits = [
  [
    "Zrozum, na czym polega praca",
    "Poznaj zadania, oczekiwania i warunki, zanim zdecydujesz się aplikować.",
  ],
  [
    "Pokaż swój wkład",
    "Dołącz CV i opisz konkretne działania, swoją odpowiedzialność oraz efekty pracy.",
  ],
  [
    "Miej proces pod ręką",
    "Wracaj do wysłanych aplikacji i sprawdzaj ich aktualny etap w swoim panelu.",
  ],
] as const;

const employerBenefits = [
  [
    "Opisz potrzebę zespołu",
    "Pokaż, co osoba na tym stanowisku ma zrobić z AI i jakie doświadczenie będzie przydatne.",
  ],
  [
    "Przejrzyj doświadczenie w kontekście roli",
    "Czytaj CV i odpowiedź kandydata, sprawdzaj źródła objaśnień i zapisuj pytania do rozmowy.",
  ],
  [
    "Zachowaj kontekst kolejnej decyzji",
    "Przeglądaj kandydatów według oferty, prowadź notatkę i aktualizuj etap rekrutacji.",
  ],
] as const;

export default function MethodologyPage() {
  const { state } = usePrototype();
  const employer = currentPerson(state)?.role === "employer";
  const publishHref = employer
    ? "/app/oferty/nowa"
    : "/auth/sign-in?audience=employer&next=/app/oferty/nowa";
  const recruiterHref = employer
    ? "/app/kandydaci"
    : "/auth/sign-in?audience=employer&next=/app/kandydaci";

  return (
    <article className="orbital-container about-page">
      <header className="orbital-editorial-heading about-hero">
        <div>
          <p className="about-eyebrow">O DoRoboty.ai</p>
          <h1>Dobra praca z AI zaczyna się od konkretów.</h1>
          <p className="about-lead">
            Łączymy osoby, które tworzą, wykorzystują i rozwijają AI, z firmami szukającymi ich
            umiejętności. Pomagamy zrozumieć rolę, pokazać własne doświadczenie i przygotować się do
            rozmowy.
          </p>
          <div className="orbital-action-pair">
            <Link to="/oferty" className={buttonVariants({ size: "lg" })}>
              Przeglądaj oferty <ArrowRight aria-hidden="true" />
            </Link>
            <Link to={publishHref} className={buttonVariants({ size: "lg", variant: "outline" })}>
              Dodaj ofertę <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
        <OrbitalArt />
      </header>

      <section className="about-purpose" aria-labelledby="about-purpose">
        <h2 id="about-purpose">Dobra rozmowa daje obu stronom powód, żeby iść dalej.</h2>
        <p>
          Do tego dążymy. Kandydat powinien wiedzieć, jaką pracę będzie wykonywać. Pracodawca
          potrzebuje zrozumieć, co ta osoba potrafi zrobić. Dlatego skupiamy się na zadaniach,
          własnym wkładzie i efektach, o których można porozmawiać.
        </p>
      </section>

      <div className="about-audiences">
        <section className="about-audience" aria-labelledby="about-candidate">
          <p className="about-eyebrow">Dla kandydatów</p>
          <h2 id="about-candidate">Znajdź miejsce dla swoich umiejętności.</h2>
          <dl className="about-benefits">
            {candidateBenefits.map(([title, description]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <Link to="/oferty" className="about-link">
            Znajdź swoją rolę <ArrowRight aria-hidden="true" />
          </Link>
        </section>

        <section className="about-audience" aria-labelledby="about-employer">
          <p className="about-eyebrow">Dla pracodawców</p>
          <h2 id="about-employer">Poznaj doświadczenie, które przyda się zespołowi.</h2>
          <dl className="about-benefits">
            {employerBenefits.map(([title, description]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <Link to={recruiterHref} className="about-link">
            Poznaj panel rekrutera <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </div>

      <section className="about-section" aria-labelledby="about-categories">
        <div className="about-section-heading">
          <h2 id="about-categories">Trzy sposoby pracy z AI.</h2>
          <p>Wybierz obszar, w którym chcesz pracować albo rozwijać swój zespół.</p>
        </div>
        <div className="about-categories">
          {categories.map((category) => (
            <section
              key={category.id}
              data-category={category.id}
              className="about-category orbital-route-card"
            >
              <h3>{category.label}</h3>
              <p className="about-category-title">{category.title}</p>
              <p>{category.description}</p>
              <Link to={`/oferty?category=${category.id}`} className="about-link">
                Oferty {category.label} <ArrowUpRight aria-hidden="true" />
              </Link>
            </section>
          ))}
        </div>
      </section>

      <section className="about-section about-ai" aria-labelledby="about-ai">
        <div>
          <p className="about-eyebrow">AI w procesie rekrutacji</p>
          <h2 id="about-ai">Od opisu doświadczenia do pytań na rozmowę.</h2>
          <p>
            Własny wkład, użycie AI w pracy i ocena efektu pomagają spojrzeć na doświadczenie w
            kontekście konkretnej roli. Objaśnienia odsyłają do materiałów kandydata i wskazują
            informacje, które warto doprecyzować.
          </p>
          <p>
            Rekruter może sprawdzić źródła, zapisać swoje wnioski i zdecydować o kolejnym kroku.
            Kandydat ma przestrzeń, żeby opowiedzieć o swojej pracy własnymi słowami.
          </p>
        </div>
        <dl className="about-tools">
          <div>
            <dt>Przejrzyj doświadczenie z AI</dt>
            <dd>Zobacz, co wynika z aplikacji, i o co warto zapytać podczas rozmowy.</dd>
          </div>
          <div>
            <dt>Zapytaj AI</dt>
            <dd>
              Gdy usługa AI jest dostępna, dopytaj o szczegóły z CV i odpowiedzi kandydata.
              Odpowiedź możesz sprawdzić w podanych źródłach.
            </dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
