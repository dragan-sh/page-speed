import type { Page } from "@/lib/data";
import { Filmstrip } from "./filmstrip";
import { FixList, InShort, LighthouseScores, MetricGauge, WhatLoadsFirst } from "./result";

/** Everything under the heading on a check result (N2). */
export function CheckResultBody({ page, issueBase }: { page: Page; issueBase?: string }) {
  const { result } = page;
  return (
    <div className="mt-6 flex flex-col gap-4 lg:gap-5">
      <InShort text={result.summary} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
        <MetricGauge metric="lcp" value={page.lcp} rating={page.lcpRating} />
        <MetricGauge metric="inp" value={page.inp} />
        <MetricGauge metric="cls" value={page.cls} />
      </div>

      <LighthouseScores scores={result.scores} />

      <div className="grid grid-cols-1 gap-4 lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <FixList issues={result.issues} alsoWorthDoing={result.alsoWorthDoing} issueBase={issueBase} />
        <WhatLoadsFirst files={result.files} />
      </div>

      <Filmstrip frames={result.frames} />
    </div>
  );
}
