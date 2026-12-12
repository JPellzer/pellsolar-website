import { useSearch } from 'wouter';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProjectStart from './ProjectStart';

const messages = {
  all: {title: 'Solar & Battery Storage. Installed by Pell Solar.', intro: 'New solar systems, Tesla Powerwall 3 and battery upgrades. We’ll help you compare equipment for your home and explain cash purchase, financing and available lease options.', interest: 'solar_battery' as const},
  battery: {title: 'More backup. More control over your home’s energy.', intro: 'Explore battery storage for outage protection and evening energy use. Pell Solar designs and installs systems around your home, your existing equipment and the things you want to keep running.', interest: 'battery' as const},
  powerwall: {title: 'Tesla Powerwall 3. Installed by Pell Solar.', intro: 'Add battery backup to your home or pair Powerwall 3 with a new solar system. Our team will check compatibility, explain your backup options and prepare a clear installation proposal.', interest: 'battery' as const},
  solar: {title: 'Solar designed around your home and your energy needs.', intro: 'Explore a new solar installation, with or without battery storage. We’ll review your electricity use, roof and utility rate to help you compare a system and payment options that fit.', interest: 'solar_battery' as const},
  lease: {title: 'Compare a solar lease with owning your system.', intro: 'Considering solar and battery storage? Pell Solar will explain available lease, financed purchase and cash purchase options, including the costs and responsibilities of each.', interest: 'solar_battery' as const},
};
export default function HomeEnergy() {
  const params = new URLSearchParams(useSearch());
  const requestedTopic = params.get('topic') || 'all';
  const topic = requestedTopic in messages ? requestedTopic : 'all';
  const message = messages[topic as keyof typeof messages] || messages.all;
  const solarPhoto = topic === 'solar' || topic === 'lease';
  return <><Navbar/><main className="pt-24 bg-white text-[#0B1D51]">
    <section className="bg-[#0B1D51] text-white px-5 py-12 md:py-16">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
        <div><p className="font-bold text-sm tracking-wide text-[#FED44D] mb-4">PELL SOLAR · TESLA CERTIFIED INSTALLER</p>
          <h1 className="text-4xl lg:text-5xl leading-tight font-extrabold">{message.title}</h1>
          <p className="text-lg text-white/90 leading-relaxed mt-6">{message.intro}</p>
          <a href="#consultation" className="inline-block mt-7 rounded-xl bg-[#FED44D] text-[#0B1D51] font-extrabold px-7 py-4">Request a free consultation</a>
          <p className="text-sm text-white/80 mt-4">No obligation · Southern California & Idaho’s Treasure Valley</p>
        </div>
        {topic === 'all' ? <div className="grid grid-cols-2 gap-4">
          <figure><img className="w-full h-[280px] md:h-[380px] object-cover rounded-2xl" src="/marketing/pell-rooftop-solar-installation.jpg" alt="Rooftop solar panels installed by Pell Solar"/><figcaption className="text-sm text-white/90 mt-3">Solar installations</figcaption></figure>
          <figure><img className="w-full h-[280px] md:h-[380px] object-cover rounded-2xl" style={{objectPosition:'60% 80%'}} src="/marketing/pell-tesla-battery-installation.jpg" alt="Two Tesla batteries installed by Pell Solar"/><figcaption className="text-sm text-white/90 mt-3">Tesla battery storage</figcaption></figure>
        </div> : <figure><img className="w-full h-[380px] md:h-[460px] object-cover rounded-2xl" style={{objectPosition: solarPhoto ? 'center' : 'center 80%'}} src={solarPhoto ? '/marketing/pell-rooftop-solar-installation.jpg' : '/marketing/pell-tesla-battery-installation.jpg'} alt={solarPhoto ? 'Rooftop solar panels installed by Pell Solar' : 'Two Tesla batteries installed by Pell Solar on an exterior stucco wall'}/><figcaption className="text-sm text-white/75 mt-3">{solarPhoto ? 'A Pell Solar rooftop installation.' : 'A Pell Solar Tesla battery installation.'}</figcaption></figure>}
      </div>
    </section>
    <section className="max-w-6xl mx-auto px-5 py-10" aria-label="Your home energy options">
      <div className="grid md:grid-cols-3 gap-6">
        {[['Tesla Powerwall 3 & batteries','Store energy for later and plan backup for the loads that matter. Already have solar? We’ll check your system before recommending equipment.'],['Solar installations','Explore solar panels alone or solar paired with a battery. We’ll explain the expected performance and the assumptions behind your estimate.'],['Cash, financing or lease','Compare the available ways to pay. Financing and leases are subject to eligibility and provider terms; we’ll explain your project’s actual options.']].map(([title,body])=><article key={title} className="rounded-2xl border border-slate-200 p-6"><h2 className="text-xl font-bold mb-3">{title}</h2><p className="text-slate-600 leading-relaxed">{body}</p></article>)}
      </div>
      <p className="text-sm text-slate-600 mt-6">Backup coverage, battery runtime and electricity-bill savings depend on your equipment, energy use, utility rates and system design. Site review required. CA CSLB #949122.</p>
    </section>
    <div id="consultation" className="scroll-mt-24"><ProjectStart key={message.interest} embedded defaultInterest={message.interest}/></div>
    <section className="max-w-3xl mx-auto px-5 py-10"><h2 className="text-2xl font-bold">What happens next?</h2><p className="text-slate-600 mt-3 leading-relaxed">Send your request and our team will contact you to learn about your home. We’ll review your project, explain suitable equipment and payment options, and help you decide on the next step.</p><p className="mt-4">Prefer to call? <a className="font-bold text-sky-700 underline" href="tel:8666468499">(866) 646-8499</a></p></section>
  </main><Footer/></>;
}
