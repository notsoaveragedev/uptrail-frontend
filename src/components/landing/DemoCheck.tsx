import { Alert, Button } from "antd";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LuArrowRight } from "react-icons/lu";
import { Link } from "react-router";
import { CustomInput } from "@/components/ui/CustomInput";
import { useForm } from "@/hooks/useForm";
import { fakeRequest } from "@/lib/fakeRequest";
import { DEMO_EXAMPLES, DEMO_INPUT_ID, DEMO_PLACEHOLDER_RESULT } from "@/lib/landing";
import { DEFAULT_TIMEOUT_MS, displayUrl } from "@/lib/monitors";
import { demoCheckSchema } from "@/lib/schemas";
import { runFakeTest, type TestResult } from "@/mocks/monitorTest";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";
import { TimingWaterfall } from "./TimingWaterfall";

export function DemoCheck() {
  const formRef = useRef<HTMLFormElement>(null);
  const [url, setUrl] = useState(DEMO_EXAMPLES[0]);
  const [result, setResult] = useState<TestResult | null>(null);
  const titleId = useId();

  const { formProps, fieldErrors, formError, isPending } = useForm({
    schema: demoCheckSchema,
    onSubmit: async (values) => {
      await fakeRequest(900);
      setResult(runFakeTest({ url: values.url, method: "GET", timeoutMs: DEFAULT_TIMEOUT_MS, region: "BOM" }));
    },
  });

  function tryExample(example: string) {
    flushSync(() => setUrl(example));
    formRef.current?.requestSubmit();
  }

  const isExample = result === null || Boolean(fieldErrors.url);

  return (
    <section id="try" aria-labelledby={titleId} className="scroll-mt-19 border-b border-line py-14 lg:py-22">
      <Container className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <SectionHeading titleId={titleId} title="Try a check">
            See where the time goes, from DNS lookup to the last byte.
          </SectionHeading>
          <form {...formProps} ref={formRef} className="mt-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <CustomInput
                  id={DEMO_INPUT_ID}
                  name="url"
                  aria-label="URL to check"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://your-site.com"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  className="h-11 px-4 font-mono text-sm"
                  error={fieldErrors.url}
                />
              </div>
              <Button type="primary" size="large" htmlType="submit" loading={isPending} className="h-11">
                Run check
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1 text-muted">
              Or try
              {DEMO_EXAMPLES.map((example) => (
                <Button
                  key={example}
                  type="text"
                  disabled={isPending}
                  onClick={() => tryExample(example)}
                  className="font-mono text-xs"
                >
                  {displayUrl(example)}
                </Button>
              ))}
            </div>
          </form>

          {formError && <Alert type="error" showIcon title={formError} className="mt-6" />}
        </div>

        <div className="min-w-0">
          <div
            className={`rounded-lg border border-line p-5 transition-opacity lg:p-7 ${isPending ? "opacity-40" : ""}`}
          >
            <TimingWaterfall result={isExample ? DEMO_PLACEHOLDER_RESULT : result} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <p className="text-muted">
              {isExample ? "Example result for shopnest.in." : `Result for ${displayUrl(url)} from Mumbai.`} This demo
              simulates the request in your browser.
            </p>
            {!isExample && (
              <Link
                to="/signup"
                className="flex items-center gap-1.5 text-md font-medium text-accent hover:text-accent-hover"
              >
                {result.ok ? "Check it every 30 seconds" : "Get told when this happens"}
                <LuArrowRight aria-hidden className="size-4" />
              </Link>
            )}
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {result && !isPending && `${result.statusCode ?? ""} ${result.statusText} in ${result.totalMs} ms`}
        </p>
      </Container>
    </section>
  );
}
