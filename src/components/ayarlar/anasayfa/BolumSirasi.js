import {
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  GripVertical,
  House,
} from "lucide-react";

export function BolumSirasi({
  ordered,
  saving,
  changeOrder,
  openEdit,
  handleDelete,
}) {
  return (
    <div className="space-y-3">
      {ordered.map((bolum, index) => (
        <div
          key={bolum.id}
          className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="text-slate-400">
            <GripVertical size={20} />
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-blue-600">
            <House size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-bold text-slate-900">{bolum.baslik}</p>

            <p className="mt-1 text-xs text-slate-500">
              {Number(bolum.secimTipi) === 1
                ? "Otomatik · Son Eklenenler"
                : `Manuel · ${bolum.emlakIds?.length ?? 0} villa`}
              {" · "}
              {Number(bolum.gosterimTipi) === 0 ? "Slider" : "Grid"}
              {" · "}Sıra {bolum.sira}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              bolum.aktif
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {bolum.aktif ? "Aktif" : "Pasif"}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Yukarı taşı"
              disabled={index === 0 || saving}
              onClick={() => changeOrder(bolum, -1)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
            >
              <ChevronUp size={18} />
            </button>

            <button
              type="button"
              title="Aşağı taşı"
              disabled={index === ordered.length - 1 || saving}
              onClick={() => changeOrder(bolum, 1)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
            >
              <ChevronDown size={18} />
            </button>

            <button
              type="button"
              title="Düzenle"
              onClick={() => openEdit(bolum)}
              disabled={saving}
              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
            >
              <Pencil size={18} />
            </button>

            <button
              type="button"
              title="Sil"
              onClick={() => handleDelete(bolum)}
              disabled={saving}
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
