import { Card } from "./Surfaces";

export function Table({
  head,
  children,
}: {
  head: React.ReactNode[];
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-subtle">
              {head.map((h, i) => (
                <th
                  key={i}
                  className="text-left font-medium text-text-muted text-xs uppercase tracking-wide px-4 py-3 whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">{children}</tbody>
        </table>
      </div>
    </Card>
  );
}

export function Tr({ children }: { children: React.ReactNode }) {
  return (
    <tr className="hover:bg-elevated/50 transition-colors">{children}</tr>
  );
}

export function Td({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`px-4 py-3 align-middle whitespace-nowrap ${className ?? ""}`}>
      {children}
    </td>
  );
}
