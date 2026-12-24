import { Search, RotateCcw } from "lucide-react";
import EmlakSearch from "@/components/emlak/emlakSearch";

export function MuhasebeFiltreleri({
  handleSubmit,
  onFilter,
  register,
  control,
  onReset,
}) {
  return (
    <form
      onSubmit={handleSubmit(onFilter)}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2">
        <Search size={18} className="text-blue-600" />
        <h2 className="text-sm font-bold text-slate-900">Finansal Filtreler</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label
            className="mb-2 block text-xs font-semibold text-slate-600"
            htmlFor="baslangicTarihi"
          >
            Onay Tarihi Başlangıcı
          </label>
          <input
            id="baslangicTarihi"
            type="date"
            {...register("baslangicTarihi")}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label
            className="mb-2 block text-xs font-semibold text-slate-600"
            htmlFor="bitisTarihi"
          >
            Onay Tarihi Bitişi
          </label>
          <input
            id="bitisTarihi"
            type="date"
            {...register("bitisTarihi")}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Emlak
          </label>
          <EmlakSearch control={control} name="emlakId" />
          <p className="mt-1.5 text-xs text-slate-400">
            Boş bırakılırsa tüm emlaklar dahil edilir.
          </p>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw size={16} /> Sıfırla
        </button>
        <button
          type="submit"
          className="h-10 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Filtrele
        </button>
      </div>
    </form>
  );
}
