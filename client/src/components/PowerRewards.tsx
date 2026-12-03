import { Link } from "wouter";
import { BatteryCharging, Sun, Smartphone, Share2, CheckCircle2, ArrowRight, Gift } from "lucide-react";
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
      <img src="/christmas-banner-lights.svg" alt="" aria-hidden="true" className="block w-full h-14 pointer-events-none" />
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
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_64px] sm:grid-cols-[minmax(0,1fr)_96px] items-center gap-3 md:gap-5">
            <div>
              <p className="text-base leading-relaxed text-[#44594a]">A Tesla Powerwall 3 Expansion with standard installation on an eligible system—or a $6,000 check.</p>
              <span className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#17623b] px-4 md:px-6 py-4 text-base md:text-lg font-bold text-white shadow-sm group-hover:bg-[#124e2f]">Explore Power Rewards <span aria-hidden="true" className="ml-2">→</span></span>
            </div>
            <img src="/christmas-rewards-tree-realistic.png" alt="" aria-hidden="true" className="w-full h-auto origin-bottom-right scale-150 pointer-events-none" />
          </div>
          <span className="block mt-3 text-sm leading-relaxed text-[#536653]">Qualifying completed and funded referrals. Eligibility and installation review apply.</span>
        </div>
        <div className="relative flex flex-col gap-6 p-6 md:block md:p-0 md:min-h-full overflow-hidden bg-[#153e32]">
          <img src="/christmas-rewards-home.png" alt="Illustration of a solar home decorated with Christmas lights" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09281e]/95 via-transparent to-transparent" />
          <div className="relative self-end md:absolute md:top-4 md:right-5 rounded-xl bg-[#0b1d51]/90 border border-white/25 px-4 py-3 text-center shadow-lg">
            <img src="/rewards-expansion-bright.png" alt="Tesla Powerwall 3 Expansion product rendering" className="h-24 md:h-36 w-auto mx-auto object-contain" />
            <span className="block mt-2 text-[10px] font-bold tracking-wide text-white">EXPANSION REWARD</span>
          </div>
          <div className="relative md:absolute md:bottom-6 md:left-6 md:right-6 text-white">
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
      className="bg-[#0b1d51] text-white pb-14 md:pb-20 scroll-mt-24"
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
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 flex items-center gap-4">
              <div className="flex-1 space-y-4">
              <p className="text-xl font-bold">Tesla Powerwall 3 Expansion</p>
              <p className="text-base text-white/85">
                With standard installation on an eligible, compatible Powerwall
                3 system.
              </p>
              <p className="text-3xl font-extrabold text-[#64f5a0]">
                Or $6,000 cash.
              </p>
              </div>
              <img src="/rewards-expansion-bright.png" alt="Tesla Powerwall 3 Expansion product rendering" className="w-24 sm:w-28 h-48 object-contain shrink-0" />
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
        <div className="mt-14 mb-6">
          <p className="flex items-center gap-2 text-[#8de0ff] text-sm font-extrabold tracking-widest"><Gift aria-hidden="true" className="h-5 w-5" /> SHARE A LITTLE CHRISTMAS CHEER</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-extrabold">Every qualifying project gets you closer.</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="relative overflow-hidden rounded-3xl bg-[#c9f5df] text-[#103c2a] p-7 md:p-8 shadow-lg">
            <BatteryCharging aria-hidden="true" className="absolute right-7 top-7 h-16 w-16 text-[#187442]" strokeWidth={1.5} />
            <div className="flex items-baseline gap-3"><span className="text-7xl font-black leading-none">1</span><span className="text-2xl font-bold">point</span></div>
            <h3 className="mt-6 text-2xl font-extrabold">Battery or expansion</h3>
            <p className="mt-3 text-base leading-relaxed">Refer someone who needs battery backup—or more storage for a compatible system they already own.</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/65 px-4 py-2 text-sm font-bold"><CheckCircle2 aria-hidden="true" className="h-5 w-5" /> Eligible expansion-only projects count</div>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-[#bcecff] text-[#0b3147] p-7 md:p-8 shadow-lg">
            <div aria-hidden="true" className="absolute right-7 top-7 flex items-center gap-1 text-[#076784]"><Sun className="h-12 w-12" strokeWidth={1.5} /><BatteryCharging className="h-10 w-10" strokeWidth={1.5} /></div>
            <div className="flex items-baseline gap-3"><span className="text-7xl font-black leading-none">2</span><span className="text-2xl font-bold">points</span></div>
            <h3 className="mt-6 text-2xl font-extrabold">Solar + battery</h3>
            <p className="mt-3 text-base leading-relaxed">Refer someone who wants solar panels and a battery installed together. Each qualifying combined project earns two points.</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/65 px-4 py-2 text-sm font-bold"><Sun aria-hidden="true" className="h-5 w-5" /> Six combined projects reach the goal</div>
          </div>
        </div>
        <div className="mt-6 rounded-3xl border border-[#a8d5e8] bg-[#eaf5ff] text-[#10224d] p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-lg"><p className="text-xs font-extrabold tracking-widest text-[#187442]">ONE EXAMPLE OF REACHING YOUR GOAL</p><h3 className="mt-2 text-2xl md:text-3xl font-extrabold">6 solar + battery projects.<br /><span className="text-[#187442]">12 points. Your choice of reward.</span></h3></div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2" aria-label="Example: six completed and funded solar-plus-battery projects, worth two points each">
              {[1,2,3,4,5,6].map(n=><div key={n} className="rounded-xl bg-white border border-[#a8d5e8] px-4 py-3 text-center"><span className="block text-xs text-[#466275]">Project {n}</span><span className="block mt-1 text-2xl font-extrabold text-[#187442]">+2</span></div>)}
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#466275]">Or reach 12 points with 12 battery/expansion projects, or a mix. Points become available only after completed installation and funding are verified. An introduction alone does not earn points.</p>
        </div>
        <div className="mt-12 overflow-hidden rounded-3xl bg-[#10224d] border border-[#75d7ef]/35 grid md:grid-cols-[1.35fr_1fr]">
          <img src="/christmas-rewards-garland.svg" alt="" className="md:col-span-2 w-full h-auto" />
          <div className="p-7 md:p-10">
            <p className="text-[#75d7ef] text-sm font-extrabold tracking-widest">YOUR REFERRALS, ALL IN ONE PLACE</p>
            <h2 className="mt-3 text-3xl md:text-4xl leading-tight font-extrabold">Share in seconds.<br />Track every step.</h2>
            <div className="mt-6 space-y-4 text-base">
              <p className="flex items-center gap-3"><Share2 aria-hidden="true" className="h-6 w-6 shrink-0 text-[#73efad]" /> Send your personal link by text or email.</p>
              <p className="flex items-center gap-3"><CheckCircle2 aria-hidden="true" className="h-6 w-6 shrink-0 text-[#73efad]" /> Follow your referred projects.</p>
              <p className="flex items-center gap-3"><BatteryCharging aria-hidden="true" className="h-6 w-6 shrink-0 text-[#73efad]" /> See pending and available points.</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={ACCOUNT} className="inline-flex items-center gap-2 rounded-xl bg-[#73efad] text-[#10224d] px-5 py-4 font-extrabold focus-visible:outline-4 focus-visible:outline-white">Open your account <ArrowRight aria-hidden="true" className="h-5 w-5" /></a>
              <a href={APP} className="inline-flex items-center gap-2 rounded-xl border border-white/60 px-5 py-4 font-bold focus-visible:outline-4 focus-visible:outline-[#73efad]"><Smartphone aria-hidden="true" className="h-5 w-5" /> iPhone app</a>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-white/80">No download needed to use your account in a browser. The updated iPhone points experience is awaiting Apple review; use the browser for Power Rewards until it is released, then sign in with the same account.</p>
          </div>
          <div className="flex items-center justify-center p-8 bg-gradient-to-br from-[#184b60] to-[#12294d]" aria-hidden="true">
            <div className="w-full max-w-[260px] rounded-[32px] border-4 border-[#75d7ef]/50 bg-[#f3fbff] p-5 text-[#10224d] shadow-2xl">
              <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#10224d]/20" />
              <img src="/manus-storage/pell-logo-yellow_77e86543.png" alt="" className="mx-auto h-20 w-auto" />
              <p className="mt-3 text-center text-xs font-bold tracking-wider text-[#36738a]">SHARE · FOLLOW · EARN</p>
              <div className="mt-5 rounded-2xl bg-[#10224d] p-4 text-white"><Share2 className="h-7 w-7 text-[#73efad]" /><p className="mt-2 text-lg font-extrabold">Your personal<br />referral link</p><p className="mt-2 text-xs text-white/75">Easy to share with friends<br />and neighbors.</p></div>
              <div className="mt-3 rounded-xl bg-[#c9f5df] p-3 text-sm font-bold text-[#103c2a]">Project updates</div>
              <div className="mt-2 rounded-xl bg-[#bcecff] p-3 text-sm font-bold">Your reward progress</div>
              <p className="mt-4 text-center text-[10px] text-slate-500">Illustration of account features</p>
            </div>
          </div>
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
