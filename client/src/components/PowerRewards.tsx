import { Link } from "wouter";
export const REWARDS_PAGE = "/power-rewards";
const INFO =
  "https://app.pellsolar.com/power-rewards.html?utm_source=website&utm_medium=owned&utm_campaign=power_rewards_launch&utm_content=homepage";
const ACCOUNT =
  "https://app.pellsolar.com/app?utm_source=website&utm_medium=owned&utm_campaign=power_rewards_launch&utm_content=member_login";
const APP = "https://apps.apple.com/us/app/pell-solar-referral/id6760663938";
export function PowerRewardsAnnouncement() {
  return (
    <Link href={REWARDS_PAGE} className="block bg-[#153e32] text-[#fff8e9] no-underline border-b-2 border-[#b7ddc9] focus-visible:outline-4 focus-visible:outline-[#80e6ac]">
      <div className="max-w-7xl mx-auto px-5 py-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-4 text-center">
        <span className="text-xs font-extrabold tracking-widest text-white">CHRISTMAS AT PELL SOLAR</span>
        <span className="text-base md:text-lg font-bold">Refer friends. Earn an expansion or $6,000 cash.</span>
        <span className="text-sm font-semibold underline underline-offset-4">12-point goal · See how it works →</span>
      </div>
    </Link>
  );
}
export function PowerRewardsHomeLink() {
  return (
    <Link
      href={REWARDS_PAGE}
      className="group relative block overflow-hidden rounded-3xl border-2 border-[#b7ddc9] bg-white text-[#153e32] no-underline shadow-[0_18px_60px_rgba(0,0,0,0.35)] focus-visible:outline-4 focus-visible:outline-[#80e6ac]"
    >
      <div className="grid md:grid-cols-[1.35fr_1fr] text-left">
        <div className="relative p-6 md:p-8">
          <span className="inline-flex rounded-full bg-[#153e32] px-3 py-1.5 text-xs font-extrabold tracking-wider text-white">PELL POWER REWARDS · CHRISTMAS EDITION</span>
          <h2 className="mt-5 text-[34px] md:text-[42px] font-extrabold leading-[1.08] tracking-tight">Battery expansion.<br /><span className="text-[#187442]">Or $6,000 cash.</span></h2>
          <p className="mt-4 text-lg font-bold">Refer friends. Earn 12 points. Choose.</p>
          <p className="mt-2 max-w-lg text-base leading-relaxed text-[#44594a]">A Tesla Powerwall 3 Expansion with standard installation on an eligible system—or a $6,000 check.</p>
          <span className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#17623b] px-6 py-4 text-lg font-bold text-white shadow-sm group-hover:bg-[#124e2f]">Explore Power Rewards <span aria-hidden="true" className="ml-3">→</span></span>
          <span className="block mt-3 text-sm leading-relaxed text-[#536653]">Qualifying completed and funded referrals. Eligibility and installation review apply.</span>
        </div>
        <div className="relative min-h-56 md:min-h-full overflow-hidden bg-[#153e32]">
          <img src="/christmas-rewards-home.png" alt="Illustration of a solar home decorated with Christmas lights" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09281e]/95 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <span className="block text-white text-sm font-bold tracking-widest">SHARE A LITTLE GOOD ENERGY</span>
            <span className="block mt-2 font-serif text-3xl leading-tight">Make spirits bright.<br />And your next reward bigger.</span>
          </div>
        </div>
      </div>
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
      <img src="/christmas-rewards-garland.svg" alt="" className="w-full h-auto max-h-28" />
      <div className="max-w-6xl mx-auto px-6 pt-6">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <img src="/manus-storage/pell-logo-yellow_77e86543.png" alt="Pell Solar — Let the Sun Shine In" className="w-32 h-auto shrink-0" />
              <p className="text-white font-bold text-xs sm:text-sm tracking-widest">CHRISTMAS GOOD ENERGY<br />PELL POWER REWARDS</p>
            </div>
            <Heading className="text-4xl md:text-5xl font-extrabold leading-tight mb-5">
              A little Christmas cheer.
              <br />
              <span className="text-white">A powerful reward.</span>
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
              <p className="text-3xl font-extrabold text-[#64f5a0]">
                Or $6,000 cash.
              </p>
            </div>
            <a
              href={INFO}
              className="inline-flex bg-[#17623b] border border-white/50 text-white font-bold text-lg px-6 py-4 rounded-lg mt-6 focus-visible:outline-4 focus-visible:outline-white"
            >
              Check program availability
            </a>
            <p className="mt-4 text-base font-semibold text-white">
              New enrollment is being prepared and is not open yet.
            </p>
            <p className="mt-4 text-base text-white/85">
              Customers and noncustomers welcome where eligible. No purchase
              required to join.
            </p>
            <p className="mt-3 text-base">
              Already a member?{" "}
              <a
                href={ACCOUNT}
                className="underline underline-offset-4 font-bold text-white"
              >
                Sign in to track your referrals
              </a>
              .
            </p>
          </div>
          <div className="bg-white text-[#173f32] rounded-2xl overflow-hidden">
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
            <p className="text-3xl font-extrabold text-white">1 point</p>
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
            <p className="text-3xl font-extrabold text-white">2 points</p>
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
            className="inline-flex justify-center rounded-lg border border-white/60 px-6 py-4 font-bold text-base focus-visible:outline-4 focus-visible:outline-[#80e6ac]"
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
