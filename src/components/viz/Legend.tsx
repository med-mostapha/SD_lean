const items = [
  { cls: "bg-cmp", label: "comparaison" },
  { cls: "bg-swp", label: "échange / déplacement" },
  { cls: "bg-active", label: "minimum / valeur à insérer" },
  { cls: "border-2 border-ok", label: "partie triée" },
  { cls: "bg-ok", label: "à sa place définitive" },
];

export function Legend({ pointer = true }: { pointer?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={`size-3 rounded-sm ${i.cls}`} />
          {i.label}
        </li>
      ))}
      {pointer && (
        <li className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] font-semibold text-ptr">▲i</span>
          indice / pointeur
        </li>
      )}
    </ul>
  );
}
