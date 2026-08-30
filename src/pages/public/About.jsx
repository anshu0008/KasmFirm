import React, { useState } from 'react';
import { Button } from '@mui/material';
import { BookConsultationModal } from '../../components/common/BookConsultationModal';

export const About = () => {
  const [modalOpen, setModalOpen] = useState(false);

  const leadershipTeam = [
    {
      name: 'Nainit Savla',
      role: 'Senior Managing Partner',
      credentials: 'FCA, DISA (ICAI), Registered Valuer (IBBI)',
      experience: '22+ Years in Direct Tax, Appellate Litigation & Corporate Structuring',
      bio: 'Nainit leads the firm’s direct tax litigation and high-stakes corporate advisory divisions. He has successfully represented multinational enterprises and prominent business families before the Income Tax Appellate Tribunal (ITAT) and appellate commissioners.',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjokzscqHThTZcFr31S8UFjrFjKlcQfA35GHySsoFN-n0vVblWKGuMe19JrLBYehxcJXFHhf0tdgWlFk1jnYyqHABvA_4b2BBXYImJRmD9pzRRby7fEFV355filBgD9TWjEyZsD_c7FhCEGjoYWAJcsVxVynukL1AcF97EW0eQoykR-W9c_YX2uKn1l1h8odvbz3ewEvqCPuwBtZ-SkmctlWFbsUqcih8De5qriMnrwr4SFMUIc2BCkg',
    },
    {
      name: 'Rajesh K.',
      role: 'Head of Audit & Assurance',
      credentials: 'FCA, CISA, Forensic Accounting Specialist (ICAI)',
      experience: '18+ Years in Statutory Audits, CARO 2020 & Risk Management',
      bio: 'Rajesh oversees the statutory and internal audit practice for listed and large mid-market entities. He specializes in designing robust Internal Financial Controls (ICFR) and automated ERP audit routines.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    },
    {
      name: 'Megha D.',
      role: 'Partner – Corporate Law & ESG Advisory',
      credentials: 'ACA, CS (ICSI), Diploma in International Taxation',
      experience: '14+ Years in Startup India 80-IAC, FEMA FDI & BRSR Disclosures',
      bio: 'Megha spearheads the cross-border FEMA desk and high-growth startup practice. She has advised over 120+ venture-backed founders through Section 80-IAC tax holiday applications, FDI Single Master Form filings, and ESG compliance.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    },
  ];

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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {leadershipTeam.map((partner, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={partner.image}
                    alt={partner.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div>
                    <h3 className="font-bold text-xl text-[#131b2e]">{partner.name}</h3>
                    <div className="text-xs font-semibold text-[#00288e]">{partner.role}</div>
                    <div className="text-[11px] text-[#757785] mt-0.5">{partner.credentials}</div>
                  </div>
                  <div className="text-xs font-medium text-[#D4AF37] bg-[#131b2e] px-2.5 py-1 rounded inline-block">
                    {partner.experience}
                  </div>
                  <p className="text-xs text-[#444653] leading-relaxed">
                    {partner.bio}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => setModalOpen(true)}
                  className="border-[#00288e] text-[#00288e] text-xs font-bold py-2 rounded-lg"
                >
                  Consult with {partner.name.split(' ')[0]}
                </Button>
              </div>
            </div>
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
            <div className="bg-slate-800/70 p-6 rounded-2xl border border-slate-700 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">gavel</span>
              <h3 className="font-bold text-lg text-white">Statutory Independence</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Unyielding objectivity in audit and assurance, ensuring investor confidence across every financial statement we certify.
              </p>
            </div>

            <div className="bg-slate-800/70 p-6 rounded-2xl border border-slate-700 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">lock</span>
              <h3 className="font-bold text-lg text-white">Complete Discretion</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bank-grade confidentiality protocols protecting client business models, cap tables, and private family office assets.
              </p>
            </div>

            <div className="bg-slate-800/70 p-6 rounded-2xl border border-slate-700 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">bolt</span>
              <h3 className="font-bold text-lg text-white">Rapid Responsiveness</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Direct partner communication channels. No bureaucratic delays when urgent assessment deadlines arise.
              </p>
            </div>

            <div className="bg-slate-800/70 p-6 rounded-2xl border border-slate-700 space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#D4AF37]">trending_up</span>
              <h3 className="font-bold text-lg text-white">Enterprise Value Creation</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Unlocking legitimate tax incentives, optimizing cash flows, and enhancing bottom-line profitability for our clients.
              </p>
            </div>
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
            onClick={() => setModalOpen(true)}
            className="bg-[#00288e] text-white font-bold px-8 py-3 rounded-lg shadow-md"
          >
            Schedule Partner Meeting
          </Button>
        </div>
      </section>

      <BookConsultationModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};
