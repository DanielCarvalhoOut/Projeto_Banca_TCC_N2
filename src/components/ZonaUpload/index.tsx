import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import Ilustracao from '../Ilustracao';

interface ZonaUploadProps {
  titulo: string;
  dica: string;
  aceitar?: string;
  erro?: string | null;
  aoSelecionar: (arquivo: File | undefined) => void;
}

export default function ZonaUpload({ titulo, dica, aceitar = 'application/pdf', erro, aoSelecionar }: ZonaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);

  const aoEscolher = (e: ChangeEvent<HTMLInputElement>) => {
    aoSelecionar(e.target.files?.[0]);
    e.target.value = '';
  };

  const aoSoltar = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setArrastando(false);
    aoSelecionar(e.dataTransfer.files[0]);
  };

  return (
    <>
      <input type="file" ref={inputRef} accept={aceitar} className="d-none" onChange={aoEscolher} />
      <div
        className={`upload-dropzone mb-1 ${erro ? 'com-erro' : ''} ${arrastando ? 'arrastando' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={aoSoltar}
      >
        <Ilustracao nome="envio" largura={150} className="upload-dropzone-ilustracao" />
        <div className="fw-semibold text-dark mb-1">{titulo}</div>
        <div className="text-secondary small">{dica}</div>
      </div>
      {erro && <div className="text-danger small mb-3">{erro}</div>}
    </>
  );
}
