"use client";

import EntitySearch from "@/components/common/EntitySearch";
import { House } from "lucide-react";
import { searchEmlaklar, getEmlakById } from "@/app/services/emlak.service";

function getEmlakName(emlak) {
  return (
    emlak?.emlakAdi ??
    emlak?.["emlakAdı"] ??
    emlak?.EmlakAdı ??
    `Villa #${emlak?.id}`
  );
}

export default function EmlakSearch({ name = "emlakId", ...props }) {
  return (
    <EntitySearch
      {...props}
      name={name}
      label="Villa"
      icon={House}
      placeholder="Villa adı ile ara..."
      removeLabel="Villa seçimini kaldır"
      getLabel={getEmlakName}
      fetchOne={getEmlakById}
      find={searchEmlaklar}
    />
  );
}
