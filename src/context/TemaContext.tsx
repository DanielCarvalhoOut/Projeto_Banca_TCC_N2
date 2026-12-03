import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Tema = 'claro' | 'escuro';

interface TemaContextData {
  tema: Tema;
  alternarTema: () => void;
}

const CHAVE_TEMA = 'bancatcc_tema';

const TemaContext = createContext<TemaContextData>({ tema: 'claro', alternarTema: () => {} });

function temaInicial(): Tema {
  const salvo = localStorage.getItem(CHAVE_TEMA);
  if (salvo === 'claro' || salvo === 'escuro') return salvo;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial);

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.dataset.tema = tema;
    raiz.dataset.bsTheme = tema === 'escuro' ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'escuro' ? '#0b1814' : '#17483a');
  }, [tema]);

  const alternarTema = () => {
    setTema((atual) => {
      const proximo = atual === 'escuro' ? 'claro' : 'escuro';
      localStorage.setItem(CHAVE_TEMA, proximo);
      return proximo;
    });
  };

  return <TemaContext.Provider value={{ tema, alternarTema }}>{children}</TemaContext.Provider>;
}

export function useTema(): TemaContextData {
  return useContext(TemaContext);
}
