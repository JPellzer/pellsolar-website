import { ArrowRight, Phone, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProjectStart from "./ProjectStart";

const questions = [
  [
    "Could my home qualify?",
    "Pell Solar offers Solar Zero in California for single-family homes where the owner lives. You’ll need enough home equity after including the project amount. Everyone on title must sign. The program provider reviews credit, the appraisal and your existing mortgage before deciding.",
  ],
  [
    "What if I already have solar?",
    "You can ask about adding a battery to your existing panels. We’ll look at your equipment and talk about what you want to keep running during an outage.",
  ],
  [
    "How much could I owe later?",
    "At a minimum, you repay the amount the program provided. The agreement uses an adjusted starting home value to calculate the provider’s share of any increase. If your home rises in value quickly, you could owe substantially more. Ask us to show you a few possible sale dates and home values side by side.",
  ],
  [
    "What if I move or want to pay early?",
    "Selling means settling the agreement at that time. If you plan to move soon, you may have little time to build up bill savings. You can also settle early without a prepayment penalty. If you stay through the end of the term, you’ll need a plan to pay the full amount then.",
  ],
  [
    "Will I still get an electric bill?",
    "Yes. Utility charges depend on how much electricity you use, what your panels produce and your rate plan. You keep any bill savings. They don’t automatically reduce the amount you owe under Solar Zero.",
  ],
];

export default function SolarZero() {
  return (
    <>
      <Navbar />
      <main className="text-[#0B1D51]">
        <section className="bg-[#0B1D51] text-white pt-32 lg:pt-40 pb-12 lg:pb-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div>
              <p className="uppercase font-bold tracking-[.17em] text-sm text-[#FED44D]">
                Solar Zero · California
              </p>
              <h1 className="mt-5 text-4xl sm:text-5xl xl:text-6xl tracking-tight font-extrabold leading-[1.07]">
                Solar and battery storage.
                <br />
                <span className="text-[#FED44D]">
                  No monthly system payment.
                </span>
              </h1>
              <p className="mt-6 text-lg text-blue-50 leading-relaxed">
                With Solar Zero, you own your equipment from day one with
                nothing down. Your home secures the agreement. You repay the
                amount provided plus a share of your home’s increase in value
                when you sell, settle early or reach the end of the term.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-4 items-center">
                <a
                  className="inline-flex gap-3 items-center rounded-xl px-5 py-4 font-bold bg-[#FED44D] text-[#0B1D51] hover:bg-yellow-300"
                  href="#consultation"
                >
                  Request a Solar Zero call <ArrowRight size={19} />
                </a>
                <a
                  className="inline-flex gap-2 items-center font-bold hover:underline"
                  href="tel:7144553401"
                >
                  <Phone size={17} /> (714) 455-3401
                </a>
              </div>
              <p className="mt-5 text-sm text-blue-100">
                Subject to approval. Utility bills still apply.
              </p>
            </div>
            <img
              className="order-first lg:order-last w-full rounded-2xl shadow-xl"
              width="1680"
              height="938"
              src="/marketing/solar-zero-california-house.jpg"
              alt="California home with rooftop solar, a white Tesla in the driveway and a battery and meter beside the garage"
            />
          </div>
        </section>
        <section className="bg-[#eff8f4]" aria-labelledby="savings-title">
          <div className="mx-auto max-w-6xl px-6 py-14 md:py-16">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
                  An example for one home
                </p>
                <h2
                  id="savings-title"
                  className="mt-3 text-3xl sm:text-4xl tracking-tight font-extrabold"
                >
                  What if you invested the difference?
                </h2>
                <p className="mt-5 leading-relaxed text-slate-700">
                  Imagine your electric bill drops from $351 to $49 a month.
                  That leaves{" "}
                  <strong className="text-emerald-800">$302 a month</strong> you
                  could set aside instead of sending it to the utility.
                </p>
                <p className="mt-4 leading-relaxed text-slate-700">
                  If you invested those savings each month, the account could
                  grow enough to cover your Solar Zero payoff and leave money
                  for you. You choose what to do with the savings.
                </p>
                <a
                  className="inline-flex items-center gap-2 font-bold mt-5 underline underline-offset-4"
                  href="#consultation"
                >
                  Ask us to run my numbers <ArrowRight size={17} />
                </a>
              </div>
              <div className="rounded-3xl bg-white shadow-sm p-6 sm:p-8">
                <h3 className="text-xl font-bold">
                  What could $302 a month become?
                </h3>
                <p className="mt-2 text-sm text-slate-700">
                  Over 15 years, you’d put in $54,360. The deposit stays the
                  same every month, even if electric rates go up.
                </p>
                <p className="mt-3 text-sm text-slate-700">
                  With 1% annual home appreciation, the example Solar Zero
                  payoff is <strong>$75,437</strong> in all three scenarios.
                </p>
                <table className="w-full mt-5 text-sm sm:text-base tabular-nums">
                  <caption className="text-left font-bold mb-2">
                    Hypothetical results after 15 years
                  </caption>
                  <thead className="text-slate-600 text-xs sm:text-sm">
                    <tr>
                      <th scope="col" className="text-left py-2">
                        Annual
                        <br />
                        return
                      </th>
                      <th scope="col" className="text-right py-2">
                        Account
                        <br />
                        balance
                      </th>
                      <th scope="col" className="text-right py-2">
                        After
                        <br />
                        payoff
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["0%", "$54,360", "$21,077 short"],
                      ["8%", "$104,504", "$29,067 left"],
                      ["10%", "$125,170", "$49,733 left"],
                    ].map(([rate, balance, net]) => (
                      <tr key={rate} className="border-t border-slate-200">
                        <th scope="row" className="py-3 text-left">
                          {rate}
                        </th>
                        <td className="text-right">{balance}</td>
                        <td
                          className={
                            rate === "0%"
                              ? "text-right font-bold text-amber-900"
                              : "text-right font-bold text-emerald-800"
                          }
                        >
                          {net}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-sm mt-3 text-slate-600">
                  Before taxes and fees. These returns are examples, not
                  forecasts.
                </p>
              </div>
            </div>
            <p className="mt-7 leading-relaxed text-slate-700">
              <strong>What could change?</strong> Investments can lose value,
              bill savings can vary and a faster rise in home value increases
              your payoff. If the account falls short, you still owe the
              difference.
            </p>
            <details className="mt-3">
              <summary className="cursor-pointer font-semibold">
                How we calculated this example
              </summary>
              <p className="mt-2 text-sm leading-relaxed">
                We assumed a $650,000 appraisal, $48,889 provided by Solar Zero
                and a $302 deposit at the end of each month for 15 years. The
                deposits total $54,360. For each example, we divided the
                hypothetical annual rate by 12 and compounded monthly. We
                assumed no withdrawals, fees or taxes and rounded the results to
                the nearest dollar. We subtracted the adjusted starting value of
                $617,500 and the $48,889 provided from the estimated home value
                at year 15. The payoff includes the original $48,889 plus about
                30.09% of the remaining gain.
              </p>
            </details>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Example only. Not a promise and not financial advice. The lender’s
              appraisal sets the real starting home value, and the lender’s
              final documents set the real numbers. Talk to your own financial
              advisor.
            </p>
          </div>
        </section>
        <section className="max-w-6xl mx-auto px-6 py-14 md:py-20">
          <h2 className="font-extrabold text-3xl sm:text-4xl tracking-tight">
            How Solar Zero works
          </h2>
          <div className="mt-8 grid md:grid-cols-3 gap-8">
            {[
              [
                "Design your system",
                "Tell us about your electric bill and backup needs. We’ll design solar with a battery or look at adding storage to your existing solar.",
              ],
              [
                "Compare the numbers",
                "We’ll show you the system price, how much the home equity agreement would cover and what you might save on electricity. You decide whether to apply.",
              ],
              [
                "Own now, settle later",
                "Pell Solar handles permits and installation. You keep any bill savings and make one payment to settle the agreement within the term, which can be up to 30 years.",
              ],
            ].map(([title, body], i) => (
              <article key={title} className="border-t-2 border-[#efbd24] pt-5">
                <h3 className="font-bold text-xl">
                  <span className="text-teal-700 mr-3">0{i + 1}</span>
                  {title}
                </h3>
                <p className="mt-3 leading-relaxed text-slate-700">{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="bg-[#f8f5ed]">
          <div className="mx-auto max-w-6xl px-6 py-14 md:py-20 grid md:grid-cols-[2fr_3fr] gap-8 md:gap-16">
            <div>
              <h2 className="font-extrabold text-3xl sm:text-4xl tracking-tight">
                Is it a fit for your home?
              </h2>
              <p className="mt-5 text-slate-700 leading-relaxed">
                How long you plan to stay matters. A higher home value can mean
                a larger payoff. If you might move soon, ask us to compare Solar
                Zero with buying the system outright.
              </p>
              <a
                href="#consultation"
                className="inline-flex items-center gap-2 mt-5 font-bold underline underline-offset-4"
              >
                Ask about your options <ArrowRight size={17} />
              </a>
            </div>
            <div>
              {questions.map(([question, answer]) => (
                <details
                  key={question}
                  className="group border-b border-slate-300 first:border-t"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-bold text-lg list-none">
                    {question}
                    <Plus
                      aria-hidden="true"
                      size={21}
                      className="shrink-0 group-open:rotate-45"
                    />
                  </summary>
                  <p className="pb-5 text-slate-700 leading-relaxed">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <div id="consultation" className="scroll-mt-24">
          <ProjectStart embedded solarZero />
        </div>
        <p className="mx-auto max-w-3xl text-sm leading-relaxed text-slate-600 py-8 px-5">
          Pell Solar designs and installs your system. Global Solar Store runs
          the program with funding from Unison. The appraisal and final
          agreement determine your terms and payoff. This information is not
          financial advice. Review the terms with your own financial advisor.
        </p>
      </main>
      <Footer />
    </>
  );
}
