import { Link } from "wouter";
export const REWARDS_PAGE = "/power-rewards";
const INFO =
  "https://app.pellsolar.com/power-rewards.html?utm_source=website&utm_medium=owned&utm_campaign=power_rewards_launch&utm_content=homepage";
const ACCOUNT =
  "https://app.pellsolar.com/app?utm_source=website&utm_medium=owned&utm_campaign=power_rewards_launch&utm_content=member_login";
const APP = "https://apps.apple.com/us/app/pell-solar-referral/id6760663938";
export function PowerRewardsHomeLink() {
  return (
    <Link
      href={REWARDS_PAGE}
      className="block rounded-xl border border-[#e4c48b]/60 bg-[#153e32]/95 p-4 text-white no-underline focus-visible:outline-4 focus-visible:outline-[#e4c48b]"
    >
      <span className="block text-sm font-bold tracking-wide text-[#e4c48b]">
        CHRISTMAS GOOD ENERGY · PELL POWER REWARDS
      </span>
      <span className="block text-lg font-bold mt-1">
        Refer friends. Earn 12 points. Choose an eligible battery expansion or
        $6,000.
      </span>
      <span className="block text-base mt-2 underline underline-offset-4">
        See how it works
      </span>
    </Link>
  );
}
export default function PowerRewards({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section
      id="power-rewards"
      className="bg-[#153e32] text-white pb-14 md:pb-20 scroll-mt-24"
    >
      <img src="/christmas-rewards-garland.svg" alt="" className="w-full h-auto max-h-40" />
      <div className="max-w-6xl mx-auto px-6 pt-6">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[#e4c48b] font-bold text-sm tracking-widest mb-4">
              CHRISTMAS GOOD ENERGY · PELL POWER REWARDS
            </p>
            <Heading className="text-4xl md:text-5xl font-extrabold leading-tight mb-5">
              A little Christmas cheer.
              <br />
              <span className="text-[#e4c48b]">A powerful reward.</span>
            </Heading>
            <p className="text-xl leading-relaxed mb-6">
              Introduce friends to Pell Solar. Earn points from qualifying
              installations. At <strong>12 available points</strong>, choose:
            </p>
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 space-y-4">
              <p className="text-xl font-bold">Tesla Powerwall 3 Expansion</p>
              <p className="text-base text-white/85">
                With standard installation on an eligible, compatible Powerwall
                3 system.
              </p>
              <p className="text-3xl font-extrabold text-[#e4c48b]">
                Or $6,000 cash.
              </p>
            </div>
            <a
              href={INFO}
              className="inline-flex bg-[#e4c48b] text-[#0B1D51] font-bold text-lg px-6 py-4 rounded-lg mt-6 focus-visible:outline-4 focus-visible:outline-white"
            >
              Check availability &amp; get started
            </a>
            <p className="mt-4 text-base text-white/85">
              Customers and noncustomers welcome where eligible. No purchase
              required to join.
            </p>
            <p className="mt-3 text-base">
              Already a member?{" "}
              <a
                href={ACCOUNT}
                className="underline underline-offset-4 font-bold text-[#e4c48b]"
              >
                Sign in to track your referrals
              </a>
              .
            </p>
          </div>
          <div className="bg-[#fffaf2] text-[#173f32] rounded-2xl overflow-hidden">
            <img src="/christmas-rewards-home.png" alt="Illustration of a solar home with warm Christmas lights" className="w-full h-52 md:h-64 object-cover" />
            <div className="p-6 md:p-8">
            <h2 className="text-2xl font-extrabold mb-6">
              Join. Share. Track.
            </h2>
            <ol className="space-y-6">
              {[
                {
                  title: "Join online",
                  body: "Check availability, create your referral account and review the program terms.",
                },
                {
                  title: "Send your personal link",
                  body: "Share by text or email. Your friend uses the link to contact Pell Solar, connecting their project to your account.",
                },
                {
                  title: "Follow your progress",
                  body: "See project progress, pending points and available points. At 12 available points, request your expansion installation or cash reward.",
                },
              ].map(({ title, body }, i) => (
                <li key={title}>
                  <h3 className="text-lg font-bold">
                    {i + 1}. {title}
                  </h3>
                  <p className="text-base leading-relaxed text-slate-600 mt-1">
                    {body}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-6 pt-5 border-t border-slate-200 text-base font-semibold">
              Start in your browser. No app download needed.
            </p>
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-5 mt-10">
          <div className="rounded-xl border border-white/25 p-6">
            <p className="text-3xl font-extrabold text-[#e4c48b]">1 point</p>
            <h3 className="text-xl font-bold mt-2">
              Battery-only or eligible expansion
            </h3>
            <p className="mt-2 text-base leading-relaxed text-white/85">
              Already have a compatible battery? A referred customer may only
              need more storage. A qualifying expansion-only installation
              counts, too.
            </p>
          </div>
          <div className="rounded-xl border border-white/25 p-6">
            <p className="text-3xl font-extrabold text-[#e4c48b]">2 points</p>
            <h3 className="text-xl font-bold mt-2">Solar + battery together</h3>
            <p className="mt-2 text-base leading-relaxed text-white/85">
              A qualifying combined installation earns two points. Six of these
              projects reach the 12-point reward goal.
            </p>
          </div>
        </div>
        <p className="mt-5 text-base text-white/90">
          You can also reach 12 points with 12 battery/expansion projects or a
          mix. Points become available after completed installation and funding
          are verified. An introduction alone does not earn points.
        </p>
        <div className="mt-10 border-t border-white/20 pt-8 grid md:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <h2 className="text-2xl font-bold">
              Take your referrals with you.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/85">
              Download Pell Solar Referral for iPhone to share referrals and
              follow project progress. The updated points experience is awaiting
              Apple review; use your browser for Power Rewards until the update
              is released, then sign in with the same account.
            </p>
          </div>
          <a
            href={APP}
            className="inline-flex justify-center rounded-lg border border-white/60 px-6 py-4 font-bold text-base focus-visible:outline-4 focus-visible:outline-[#e4c48b]"
          >
            Download the iPhone app
          </a>
        </div>
        <details className="mt-8 border-t border-white/20 pt-6 text-base">
          <summary className="cursor-pointer font-bold">
            Eligibility and reward details
          </summary>
          <div className="mt-4 space-y-3 text-white/80 leading-relaxed">
            <p>
              Eligible adults in participating areas. Check current availability
              and full terms before joining. Expansion rewards require system
              compatibility and site review. Standard installation scope and any
              separately quoted extra work are confirmed before fulfillment.
            </p>
            <p>
              Cash and installed rewards may be taxable; required tax documents
              must be verified. Each reward uses 12 points; additional points
              remain. Tell friends you may earn a reward. Existing earned cash
              rewards keep their original terms.
            </p>
            <p>
              Pell Solar administers the program. Apple and Tesla do not sponsor
              it. CA CSLB #949122.
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
