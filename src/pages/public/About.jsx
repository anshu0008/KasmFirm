import React from 'react';
import { Button } from '@mui/material';
import { leadershipTeam } from '../../data/mockData';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useConsultationModal } from '../../context/ConsultationModalContext';

function PartnerCard({ partner, onConsult }) {
  const credentials = partner.credentials.split(',').map((item) => item.trim()).filter(Boolean);
  const firstName = partner.name.split(' ')[0];

  return (
    <SurfaceCard as="article" className="overflow-hidden flex flex-col h-full min-w-0">
      <div className="relative h-64 sm:h-72 bg-[#e7e6ef] overflow-hidden">
        <img
          src={partner.image}
          alt=""
          className="w-full h-full object-cover object-[center_15%]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#131b2e] via-[#131b2e]/75 to-transparent px-5 pt-16 pb-4">
          <h3 className="text-xl font-bold text-white tracking-tight">{partner.name}</h3>
          <p className="mt-1 text-sm font-medium text-[#D4AF37] leading-snug">{partner.role}</p>
        </div>
      </div>

      <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1 min-w-0">
        <ul className="flex flex-wrap gap-1.5" aria-label={`${partner.name} credentials`}>
          {credentials.map((item) => (
            <li
              key={item}
              className="text-[11px] font-semibold leading-none text-[#00288e] bg-[#dae2fd] px-2 py-1.5 rounded-md"
            >
              {item}
            </li>
          ))}
        </ul>

        <p className="text-sm text-[#444653] leading-relaxed">{partner.bio}</p>

        <p className="mt-auto flex items-start gap-2 text-xs font-medium text-[#565e74] leading-snug">
          <span className="material-symbols-outlined text-base text-[#D4AF37] shrink-0" aria-hidden="true">
            workspace_premium
          </span>
          <span>{partner.experience}</span>
        </p>

        <Button
          variant="outlined"
          fullWidth
          onClick={onConsult}
          className="border-[#00288e] text-[#00288e] text-xs font-bold py-2.5 rounded-lg"
        >
          Consult with {firstName}
        </Button>
      </div>
    </SurfaceCard>
  );
}

export const About = () => {
  const { openConsultation } = useConsultationModal();

  return (
    <div className="pb-20 space-y-20">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-[#f4f2fc] to-[#fbf8ff] py-16 sm:py-20 border-b border-[#e3e1eb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <span className="bg-[#dae2fd] text-[#00288e] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            About KASM & Co.
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#131b2e] tracking-tight">
            Built on Uncompromising Ethics & Strategic Vision
          </h1>
          <p className="text-base sm:text-lg text-[#444653] leading-relaxed max-w-3xl mx-auto">
            Established under the regulations of the Institute of Chartered Accountants of India, KASM & Co. has spent over two decades serving as the trusted financial vanguard for corporate enterprises, visionary founders, and private family offices.
          </p>
        </div>
      </section>

      {/* Founding Story & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#00288e] uppercase tracking-wider">
              <span className="material-symbols-outlined text-base text-[#D4AF37]">history_edu</span>
              Our Genesis
            </div>
            <h2 className="text-3xl font-extrabold text-[#131b2e] tracking-tight">
              From Traditional Ledger Auditing to Executive Financial Co-Pilots
            </h2>
            <p className="text-sm text-[#444653] leading-relaxed">
              KASM & Co. was founded with a clear objective: to modernize Chartered Accountancy in India by coupling unyielding regulatory rigor with forward-thinking financial strategy.
            </p>
            <p className="text-sm text-[#444653] leading-relaxed">
              While traditional firms focus solely on historical data entry and post-facto compliance, our partners work alongside executive boards to engineer tax-efficient corporate holding structures, manage cross-border capital inflows under RBI regulations, and automate complex GST reconciliations.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-[#f4f2fc] rounded-xl border border-[#e3e1eb]">
                <div className="text-2xl font-extrabold text-[#00288e]">FRN: 148920W</div>
                <div className="text-xs text-[#565e74] font-medium">ICAI Firm Registration</div>
              </div>
              <div className="p-4 bg-[#f4f2fc] rounded-xl border border-[#e3e1eb]">
                <div className="text-2xl font-extrabold text-[#131b2e]">3 Mumbai Hubs</div>
                <div className="text-xs text-[#565e74] font-medium">Andheri, Vashi & Thane</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden shadow-xl border border-[#e3e1eb]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-lZTBtv5L_uS443Ovc71urJK0-tUv_jCjXSgq8RS8X9OYMdPZgTosmgX81wgXCt2qbuLtCC36edhVfdUrRLpw1q-BJdevDG2tdnG1EFVsEPLANWeDXIC_dqN-8ZMXiWhxeJR6Aqso0mrGbSKPxmDRzhUCVTnk4cZoJz12icqSoKOgoGITK2FGjtiiXlfqV6AyV-0mkDz2m8cK45OIW8jIW2j_I833bsf-MHQfcmKec-HEuyML7tX6Ig"
                alt="KASM & Co. Boardroom"
                className="w-full h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold text-[#00288e] uppercase tracking-wider">
            Practice Leadership
          </span>
          <h2 className="text-3xl font-extrabold text-[#131b2e] tracking-tight">
            Meet the Senior Partners Behind KASM & Co.
          </h2>
          <p className="text-sm text-[#444653]">
            Every client engagement is directed by veteran Chartered Accountants with deep domain mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {leadershipTeam.map((partner) => (
            <PartnerCard
              key={partner.id}
              partner={partner}
              onConsult={() => openConsultation()}
            />
          ))}
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#131b2e] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
              Guiding Ethos
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Our Core Pillars of Practice
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <SurfaceCard as="article" variant="inverse" className="p-6 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">gavel</span>
              <h3 className="font-bold text-lg text-white">Statutory Independence</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Unyielding objectivity in audit and assurance, ensuring investor confidence across every financial statement we certify.
              </p>
            </SurfaceCard>

            <SurfaceCard as="article" variant="inverse" className="p-6 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">lock</span>
              <h3 className="font-bold text-lg text-white">Complete Discretion</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bank-grade confidentiality protocols protecting client business models, cap tables, and private family office assets.
              </p>
            </SurfaceCard>

            <SurfaceCard as="article" variant="inverse" className="p-6 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">bolt</span>
              <h3 className="font-bold text-lg text-white">Rapid Responsiveness</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Direct partner communication channels. No bureaucratic delays when urgent assessment deadlines arise.
              </p>
            </SurfaceCard>

            <SurfaceCard as="article" variant="inverse" className="p-6 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">trending_up</span>
              <h3 className="font-bold text-lg text-white">Enterprise Value Creation</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Unlocking legitimate tax incentives, optimizing cash flows, and enhancing bottom-line profitability for our clients.
              </p>
            </SurfaceCard>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#131b2e]">
          Work with Mumbai’s Leading Chartered Accountants
        </h2>
        <p className="text-sm text-[#444653] max-w-xl mx-auto">
          Contact our senior partners to discuss tax planning, statutory audits, or corporate restructuring for your company.
        </p>
        <div className="pt-2">
          <Button
            variant="contained"
            onClick={() => openConsultation()}
            className="bg-[#00288e] text-white font-bold px-8 py-3 rounded-lg shadow-md"
          >
            Schedule Partner Meeting
          </Button>
        </div>
      </section>

    </div>
  );
};
