"use client";

import EntitySearch from "@/components/common/EntitySearch";
import { UserRound } from "lucide-react";
import {
  searchEmlakSahipleri,
  getEmlakSahibiById,
} from "@/app/services/emlakSahibi.service";

const find = (term, signal) => searchEmlakSahipleri(term, 10, signal);
const getLabel = (owner) => [owner?.ad, owner?.soyad].filter(Boolean).join(" ");
export default function EmlakSahibiSearch({
  name = "emlakSahibiId",
  ...props
}) {
  return (
    <EntitySearch
      {...props}
      name={name}
      label="Emlak sahibi"
      icon={UserRound}
      placeholder="Ad veya soyad ile ara..."
      removeLabel="Emlak sahibini değiştir"
      getLabel={getLabel}
      fetchOne={getEmlakSahibiById}
      find={find}
    />
  );
}
