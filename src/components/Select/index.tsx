import type { SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
  opcaoVazia?: string | false;
  rotuloOculto?: boolean;
  compacto?: boolean;
}

export default function Select({
  label,
  id,
  name,
  options,
  error,
  opcaoVazia = 'Selecione...',
  rotuloOculto = false,
  compacto = false,
  ...props
}: SelectProps) {
  const selectId = id || name;
  return (
    <div className={compacto ? '' : 'mb-3'}>
      <label htmlFor={selectId} className={rotuloOculto ? 'visually-hidden' : 'form-label'}>
        {label}
      </label>
      <select
        id={selectId}
        name={name}
        className={`form-select ${compacto ? 'form-select-sm' : ''} ${error ? 'is-invalid' : ''}`}
        {...props}
      >
        {opcaoVazia !== false && <option value="">{opcaoVazia}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
