import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import { periodoService } from '../services/periodoService';
import { encontrarVigente } from '../utils/periodos';

const PeriodoVigenteContext = createContext<PeriodoLetivo | null>(null);

export function PeriodoVigenteProvider({ children }: { children: ReactNode }) {
  const [vigente, setVigente] = useState<PeriodoLetivo | null>(null);

  useEffect(() => {
    let ativo = true;
    periodoService
      .listar()
      .then((periodos) => {
        if (ativo) setVigente(encontrarVigente(periodos));
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, []);

  return <PeriodoVigenteContext.Provider value={vigente}>{children}</PeriodoVigenteContext.Provider>;
}

export function usePeriodoVigente(): PeriodoLetivo | null {
  return useContext(PeriodoVigenteContext);
}
