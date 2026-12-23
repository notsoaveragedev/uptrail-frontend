import { useId } from "react";
import { LinkButton } from "@/components/ui/LinkButton";
import { PLANS } from "@/lib/landing";
import { planFeatures } from "@/lib/plans";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";
import { StartButton } from "./StartButton";

const [FREE, PRO] = PLANS;
const PRO_FEATURES = planFeatures("pro");
const ROWS = planFeatures("free").map((feature, index) => ({
  label: feature.label,
  free: feature.value,
  pro: PRO_FEATURES[index].value,
}));

export function PricingTable({ isSignedIn }: { isSignedIn: boolean }) {
  const titleId = useId();

  return (
    <section id="pricing" aria-labelledby={titleId} className="scroll-mt-19 border-b border-line py-14 lg:py-22">
      <Container>
        <SectionHeading titleId={titleId} title="Start free, upgrade when you need to">
          Both plans check from all three regions, use every alert channel and include a public status page.
        </SectionHeading>

        <table aria-labelledby={titleId} className="mt-10 w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[30%] lg:w-[28%]" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <td className="border-b border-line" />
              <PlanHeader plan={FREE} />
              <PlanHeader plan={PRO} />
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-b border-line">
                <th scope="row" className="py-4 pr-3 align-top font-normal text-muted lg:py-5 lg:text-body">
                  {row.label}
                </th>
                <FeatureCell value={row.free} />
                <FeatureCell value={row.pro} />
              </tr>
            ))}
          </tbody>
          <tfoot className="hidden sm:table-footer-group">
            <tr>
              <td />
              <td className="pt-8">
                <StartButton isSignedIn={isSignedIn} />
              </td>
              <td className="pt-8">
                <ProButton isSignedIn={isSignedIn} />
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-8 grid gap-3 sm:hidden">
          <StartButton isSignedIn={isSignedIn} />
          <ProButton isSignedIn={isSignedIn} />
        </div>

        <p className="mt-10 max-w-2xl text-body text-pretty text-muted">
          Upgrade, downgrade or cancel in Settings at any time.
        </p>
      </Container>
    </section>
  );
}

function PlanHeader({ plan }: { plan: (typeof PLANS)[number] }) {
  return (
    <th scope="col" className="border-b border-line pr-2 pb-8 align-bottom font-normal">
      <span className="block text-body font-medium">{plan.name}</span>
      <span className="display mt-3 block text-headline-sm lg:text-headline">{plan.price}</span>
      <span className="mt-2 block min-h-10 text-sm text-muted">{plan.period || "No card required"}</span>
    </th>
  );
}

function FeatureCell({ value }: { value: string }) {
  const tone = value === "Not included" ? "text-subtle" : "font-medium text-ink";
  return <td className={`py-4 pr-2 align-top lg:py-5 lg:text-body ${tone}`}>{value}</td>;
}

function ProButton({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <LinkButton size="large" shape="round" to={isSignedIn ? "/upgrade" : "/signup?plan=pro"}>
      Choose Pro
    </LinkButton>
  );
}
