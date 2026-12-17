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
                  Talk to Pell Solar <ArrowRight size={19} />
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
              className="rounded-[2rem] w-full"
              width="680"
              height="530"
              src="/marketing/solar-zero.svg"
              alt="Illustration of a California home with solar panels and a wall-mounted battery at sunset"
            />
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
