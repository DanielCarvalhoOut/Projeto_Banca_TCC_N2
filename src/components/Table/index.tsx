import type { ReactNode } from 'react';
import Ilustracao from '../Ilustracao';

export interface Column<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  renderActions?: (item: T) => ReactNode;
  rowClassName?: (item: T) => string;
  mensagemVazia?: string;
}

export default function Table<T extends { id: number | string }>({
  columns,
  data,
  renderActions,
  rowClassName,
  mensagemVazia = 'Nenhum registro encontrado.',
}: TableProps<T>) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            {columns.map((col, index) => (
              <th key={index}>{col.header}</th>
            ))}
            {renderActions && <th className="text-end">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (renderActions ? 1 : 0)} className="tabela-vazia">
                <Ilustracao nome="vazio" largura={120} />
                <span>{mensagemVazia}</span>
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={item.id} className={rowClassName?.(item)}>
                {columns.map((col, index) => (
                  <td key={index}>
                    {col.render ? col.render(item) : (col.accessor ? String(item[col.accessor] ?? '') : '')}
                  </td>
                ))}
                {renderActions && <td className="text-end">{renderActions(item)}</td>}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
