import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useConfiguredPostHog } from "@/lib/posthog-logger";
import { ApplicationRecord } from "./application-record";
import { hasPreparedI02Review } from "./i02-example";
import { I02RecruiterNote } from "./i02-recruiter-note";
import { useI02Review } from "./i02-review";
import { stageLabels, type Application } from "./model";
import { usePrototype } from "./store";

export function RecruitingApplication({ application }: { application: Application }) {
  const { state, run } = usePrototype();
  const posthog = useConfiguredPostHog();
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef(false);
  const company = state.companies.find((item) => item.id === application.companyId);
  const roleDescription = state.jobs.find((job) => job.id === application.jobId)?.description;
  const needsAnalysis = !application.experienceAnalysis && !hasPreparedI02Review(application);
  const i02Review = useI02Review(application, roleDescription, () => {
    void run({ type: "request_application_analysis", applicationId: application.id });
  });

  useEffect(() => {
    if (needsAnalysis)
      void run({ type: "request_application_analysis", applicationId: application.id });
  }, [application.id, needsAnalysis, run]);

  useLayoutEffect(() => {
    if (pendingFocus.current) {
      statusRef.current?.focus();
      pendingFocus.current = false;
    }
  }, [application.stage]);

  return (
    <>
      <ApplicationRecord
        application={application}
        companyName={company?.name ?? ""}
        audience="employer"
        history={application.events}
        statusRef={statusRef}
        {...i02Review}
        footer={
          <I02RecruiterNote
            application={application}
            onStageChange={async (stage, note) => {
              if (await run({ type: "stage", applicationId: application.id, stage, note })) {
                posthog?.capture("application_stage_updated", {
                  previous_stage: application.stage,
                  next_stage: stage,
                });
                setAnnouncement(`Zapisano etap: ${stageLabels[stage]}.`);
                pendingFocus.current = true;
                return true;
              }
              return false;
            }}
          />
        }
      />
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
