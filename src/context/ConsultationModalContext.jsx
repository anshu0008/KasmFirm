import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { BookConsultationModal } from '../components/common/BookConsultationModal';

const ConsultationModalContext = createContext(undefined);

export function ConsultationModalProvider({ children }) {
  const [state, setState] = useState({ open: false, preselectedService: undefined });

  const openConsultation = useCallback((preselectedService) => {
    setState({ open: true, preselectedService });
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
