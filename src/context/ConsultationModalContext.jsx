import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { BookConsultationModal } from '../components/common/BookConsultationModal';

const ConsultationModalContext = createContext(undefined);

export function ConsultationModalProvider({ children }) {
  const [state, setState] = useState({ open: false, preselectedService: undefined, partner: null });

  // partner is optional: { id, name } of a team-page leader the client asked for.
  const openConsultation = useCallback((preselectedService, partner = null) => {
    setState({
      open: true,
      preselectedService,
      partner: partner?.id ? { id: partner.id, name: partner.name } : null,
    });
  }, []);

  const closeConsultation = useCallback(() => {
    setState((current) => ({ ...current, open: false }));
  }, []);

  const value = useMemo(() => ({ openConsultation, closeConsultation }), [closeConsultation, openConsultation]);

  return (
    <ConsultationModalContext.Provider value={value}>
      {children}
      <BookConsultationModal
        open={state.open}
        onClose={closeConsultation}
        preselectedService={state.preselectedService}
        partner={state.partner}
      />
    </ConsultationModalContext.Provider>
  );
}

export function useConsultationModal() {
  const context = useContext(ConsultationModalContext);
  if (!context) {
    throw new Error('useConsultationModal must be used within ConsultationModalProvider');
  }
  return context;
}
