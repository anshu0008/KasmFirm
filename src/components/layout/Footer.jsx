import React from 'react';
import { Link } from 'react-router-dom';
import { initialServices } from '../../data/mockData';
import { NewsletterSubscribeForm } from '../common/NewsletterSubscribeForm';

export const Footer = () => {
  return (
    <footer className="bg-[#131b2e] text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1 & 2: Firm Profile & Newsletter */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00288e] text-white flex items-center justify-center font-bold text-xl shadow-md border-t border-white/20">
                K
              </div>
              <div>
                <div className="font-extrabold text-xl text-white tracking-tight">
                  KASM <span className="text-[#3755c3]">&</span> CO.
                </div>
                <div className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
                  Chartered Accountants
                </div>
              </div>
            </div>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Strategic financial leadership, direct tax advisory, statutory assurance, and international FEMA compliance for growing enterprises, startups, and private family offices.
            </p>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Subscribe to Weekly Intelligence
              </div>
              <NewsletterSubscribeForm variant="inline" source="Footer Subscription" />
            </div>
          </div>

          {/* Col 3: Practice Areas */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-[#D4AF37]">
              Practice Areas
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {initialServices.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-slate-600">›</span>
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-[#3755c3] hover:text-white font-semibold flex items-center gap-1">
                  View All Services →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Quick Navigation */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-[#D4AF37]">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About Our Firm & Partners</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">Services Directory</Link>
              </li>
              <li>
                <Link to="/insights" className="hover:text-white transition-colors">Insights & Market Briefs</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">Office Locations</Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors text-slate-500 hover:text-slate-300">
                  Staff & Partner Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Registered Office Branches */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-[#D4AF37]">
              Mumbai Offices
            </h4>
            <div className="space-y-4 text-xs text-slate-400">
              <div>
                <div className="font-semibold text-slate-200">Andheri (Headquarters)</div>
                <p className="text-[11px] text-slate-400">402, Lotus Corporate Park, Off Western Express Highway, Andheri (E), Mumbai 400063</p>
              </div>
              <div>
                <div className="font-semibold text-slate-200">Vashi (Navi Mumbai)</div>
                <p className="text-[11px] text-slate-400">704, Real Tech Park, Sector 30A, Vashi, Navi Mumbai 400703</p>
              </div>
              <div>
                <div className="font-semibold text-slate-200">Thane (Wagle Estate)</div>
                <p className="text-[11px] text-slate-400">B-301, Road No. 16, Wagle Industrial Estate, Thane 400604</p>
              </div>
            </div>
          </div>
        </div>

        {/* ICAI Mandatory Compliance & Disclaimer */}
        <div className="py-6 border-b border-slate-800 text-[11px] text-slate-500 leading-relaxed space-y-2">
          <p className="font-semibold text-slate-400">
            ICAI Compliance Notice:
          </p>
          <p>
            As per the guidelines issued by the Institute of Chartered Accountants of India (ICAI), Chartered Accountants in India are not permitted to solicit clients or advertise their services. The content on this website is solely intended for informational purposes and to facilitate communication between the firm and existing clients or interested users upon their explicit request. It does not constitute formal legal or tax counsel.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} KASM & Co. Chartered Accountants. All rights reserved. FRN: 148920W.
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Engagement</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">ICAI Code of Ethics</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
