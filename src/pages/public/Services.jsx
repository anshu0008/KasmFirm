import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, TextField, MenuItem } from '@mui/material';
import { initialServices } from '../../data/mockData';
import { BookConsultationModal } from '../../components/common/BookConsultationModal';

export const Services = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('All');
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState();

  const badges = ['All', 'Direct Tax', 'Indirect Tax', 'High Growth', 'Assurance', 'Cross-Border', 'Global Tax', 'NRI Desk', 'Advisory'];

  const filteredServices = initialServices.filter((srv) => {
    const matchesSearch =
      srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.overview.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBadge = selectedBadge === 'All' || srv.badge === selectedBadge;
    return matchesSearch && matchesBadge;
  });

  const handleBook = (title) => {
    setSelectedService(title);
    setConsultationModalOpen(true);
  };

  return (
    <div className="pb-20 space-y-16">
      {/* Header */}
      <section className="bg-gradient-to-b from-[#f4f2fc] to-[#fbf8ff] py-16 border-b border-[#e3e1eb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <span className="bg-[#dae2fd] text-[#00288e] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Practice Directory
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#131b2e] tracking-tight">
            Institutional Financial Capabilities
          </h1>
          <p className="text-base text-[#444653] leading-relaxed max-w-2xl mx-auto">
            Comprehensive chartered accountancy, litigation, cross-border remittance, and audit solutions engineered for accuracy and regulatory compliance.
          </p>

          {/* Search & Filter Bar */}
          <div className="max-w-2xl mx-auto pt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <TextField
                id="services-search-input"
                fullWidth
                size="small"
                placeholder="Search services (e.g. GST, NRI, FEMA, Audit, 80-IAC)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <span className="material-symbols-outlined text-slate-400 mr-2 text-lg">search</span>
                    ),
                  },
                }}
                className="bg-white"
              />
            </div>
            <div className="w-full sm:w-48">
              <TextField
                id="services-badge-filter"
                select
                fullWidth
                size="small"
                value={selectedBadge}
                onChange={(e) => setSelectedBadge(e.target.value)}
                className="bg-white"
              >
                {badges.map((b) => (
                  <MenuItem key={b} value={b}>
                    {b}
                  </MenuItem>
                ))}
              </TextField>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-2xl border border-[#e3e1eb] p-6 sm:p-8 luxury-card-shadow luxury-card-shadow-hover transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center group-hover:bg-[#00288e] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-2xl">{service.iconName}</span>
                  </div>
                  {service.badge && (
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-[#f4f2fc] text-[#565e74] px-2.5 py-1 rounded">
                      {service.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-[#131b2e] mb-2 group-hover:text-[#00288e] transition-colors">
                  <Link to={`/services/${service.slug}`}>
                    {service.title}
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-[#444653] leading-relaxed mb-6">
                  {service.shortDescription}
                </p>

                <div className="space-y-2 mb-6">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#565e74]">
                    Core Deliverables
                  </div>
                  {service.deliverables.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-[#444653]">
                      <span className="material-symbols-outlined text-xs text-emerald-600 mt-0.5">check_circle</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  to={`/services/${service.slug}`}
                  className="text-xs font-bold text-[#00288e] hover:text-[#1e40af] flex items-center gap-1"
                >
                  Deep Dive <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </Link>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => handleBook(service.title)}
                  className="border-[#00288e] text-[#00288e] text-xs font-semibold px-3 py-1 rounded-lg hover:bg-[#dde1ff]"
                >
                  Book Advisory
                </Button>
              </div>
            </div>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-16 space-y-3 bg-white rounded-2xl border border-dashed border-slate-300">
            <span className="material-symbols-outlined text-4xl text-slate-400">search_off</span>
            <h3 className="text-lg font-bold text-[#131b2e]">No matching services found</h3>
            <p className="text-xs text-[#565e74]">
              Try searching with another keyword like "Tax", "GST", "Audit", or "FEMA".
            </p>
            <Button
              variant="text"
              onClick={() => {
                setSearchQuery('');
                setSelectedBadge('All');
              }}
              className="text-[#00288e] font-bold text-xs"
            >
              Reset Filters
            </Button>
          </div>
        )}
      </section>

      {/* Global Consultation Modal */}
      <BookConsultationModal
        open={consultationModalOpen}
        onClose={() => setConsultationModalOpen(false)}
        preselectedService={selectedService}
      />
    </div>
  );
};
