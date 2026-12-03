import type { ReactNode } from 'react';
import Button from '../Button';
import Modal from '../Modal';

interface ModalConfirmacaoProps {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  textoConfirmar: string;
  processando?: boolean;
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

export default function ModalConfirmacao({
  aberto,
  titulo,
  children,
  textoConfirmar,
  processando = false,
  aoConfirmar,
  aoCancelar,
}: ModalConfirmacaoProps) {
  return (
    <Modal show={aberto} title={titulo} onClose={aoCancelar}>
      <div className="mb-4">{children}</div>
      <div className="d-flex justify-content-end gap-2">
        <Button variant="outline-secondary" onClick={aoCancelar} disabled={processando}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={aoConfirmar} disabled={processando}>
          {processando ? 'Excluindo…' : textoConfirmar}
        </Button>
      </div>
    </Modal>
  );
}
