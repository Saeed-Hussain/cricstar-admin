"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Select } from "@/components/ui/Field";
import type { Season } from "@/lib/types";

export function SeasonSelector({ seasons }: { seasons: Season[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("season") ?? "";

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) params.set("season", e.target.value);
    else params.delete("season");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={current} onChange={onChange} className="w-56 h-9 text-xs">
      <option value="">All seasons</option>
      {seasons.map((s) => (
        <option key={s.season_id} value={s.season_id}>
          {s.season_name} · {s.status}
        </option>
      ))}
    </Select>
  );
}
