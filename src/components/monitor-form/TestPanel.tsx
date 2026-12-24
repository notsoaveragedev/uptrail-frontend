import { Button } from "antd";
import { useId, useState } from "react";
import { LuPlay } from "react-icons/lu";
import { JsonCode } from "@/components/ui/JsonCode";
import { checkAssertions, resultStatus } from "@/lib/checkAssertions";
import { fakeRequest } from "@/lib/fakeRequest";
import { plural } from "@/lib/format";
import { isHttpUrl, type MonitorFormValues } from "@/lib/monitorForm";
import { DEFAULT_TIMEOUT_MS } from "@/lib/monitors";
import { STATUS_TEXT } from "@/lib/status";
import { runFakeTest, type TestResult } from "@/mocks/monitorTest";
import { AssertionList } from "./AssertionList";
import { RegionResults } from "./RegionResults";

type TestRun = { requestKey: string; results: TestResult[] };

function requestKeyOf({ type, url, method, headers, body, timeoutMs, regions }: MonitorFormValues) {
  return JSON.stringify([type, url, method, headers, body, timeoutMs, regions]);
}

function runInRegions(values: MonitorFormValues) {
  return values.regions.map((region) =>
    runFakeTest({
      url: values.url.trim(),
      method: values.method,
      timeoutMs: Number(values.timeoutMs) || DEFAULT_TIMEOUT_MS,
      region,
      type: values.type,
    }),
  );
}

export function TestPanel({ values }: { values: MonitorFormValues }) {
  const [run, setRun] = useState<TestRun | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const hintId = useId();
  const requestKey = requestKeyOf(values);
  const blocker = testBlocker(values);

  async function runTest() {
    setIsRunning(true);
    await fakeRequest(900);
    setRun({ requestKey, results: runInRegions(values) });
    setIsRunning(false);
  }

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <p id={hintId} className="text-xs text-muted">
          {blocker ?? `One check from ${plural(values.regions.length, "region")}. Nothing is saved.`}
        </p>
        <Button
          icon={<LuPlay />}
          onClick={runTest}
          loading={isRunning}
          disabled={blocker !== null}
          aria-describedby={hintId}
        >
          Test now
        </Button>
      </div>
      <div aria-live="polite">
        {run && (
          <TestRunView
            key={run.results[0].ranAt}
            values={values}
            results={run.results}
            isOutdated={run.requestKey !== requestKey}
          />
        )}
      </div>
    </div>
  );
}

function testBlocker({ url, regions }: MonitorFormValues) {
  if (!url.trim()) return "Enter a URL to run a test.";
  if (!isHttpUrl(url)) return "Fix the URL to run a test.";
  return regions.length === 0 ? "Pick a region to run a test." : null;
}

type TestRunViewProps = { values: MonitorFormValues; results: TestResult[]; isOutdated: boolean };

function TestRunView({ values, results, isOutdated }: TestRunViewProps) {
  const statuses = results.map((result) => resultStatus(values, result));
  const healthyCount = statuses.filter((status) => status === "up").length;
  const worstIndex = Math.max(
    statuses.findIndex((status) => status !== "up"),
    0,
  );
  const shown = results[worstIndex];

  return (
    <div className="flex flex-col gap-4 border-t border-line pt-4">
      <div className="flex flex-col gap-0.5">
        <p className={`font-medium ${STATUS_TEXT[statuses[worstIndex]]}`}>
          {healthyCount === results.length
            ? `Healthy from ${plural(results.length, "region")}`
            : `Unhealthy from ${results.length - healthyCount} of ${plural(results.length, "region")}`}
        </p>
        {isOutdated && <p className="text-xs text-degraded">The request changed since this test. Run it again.</p>}
      </div>
      <AssertionList assertions={checkAssertions(values, shown)} />
      <RegionResults results={results} />
      {shown.body && values.type !== "ssl" && (
        <details className="group text-xs">
          <summary className="cursor-pointer text-muted hover:text-ink">
            Response from {shown.region}, <span className="font-mono">{shown.sizeBytes} B</span>
          </summary>
          <div className="mt-2 rounded-md border border-line bg-panel p-3">
            <JsonCode code={shown.body} className="leading-4.5" />
          </div>
        </details>
      )}
    </div>
  );
}
