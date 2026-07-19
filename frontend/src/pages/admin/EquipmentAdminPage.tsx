import { useEffect, useState, type FormEvent } from "react";
import { equipmentApi, getApiErrorMessage } from "../../services/api";
import type { Equipment, EquipmentFormValues } from "../../types";
import { equipmentCategoryLabels, equipmentStatusBadgeClass, equipmentStatusLabels } from "../../utils/labels";
import { formatCurrency } from "../../utils/format";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import AdminSearchInput from "../../components/AdminSearchInput";
import { IconCamera, IconPencil, IconPlus, IconTrash } from "../../components/icons";
import { useAdminHeader } from "../../context/AdminHeaderContext";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";

const emptyForm: EquipmentFormValues = {
  name: "",
  category: "Camera",
  brand: "",
  description: "",
  imageUrl: "",
  pricePerDay: 0,
  depositAmount: 0,
  status: "Available"
};

export default function EquipmentAdminPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EquipmentFormValues>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const toast = useToast();
  const confirm = useConfirm();

  useAdminHeader(
    "Kho Thiết Bị",
    <AdminSearchInput value={search} onChange={setSearch} placeholder="Tìm tên, hãng..." />
  );

  function load() {
    setLoading(true);
    equipmentApi
      .list()
      .then((res) => setEquipment(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditForm(item: Equipment) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      brand: item.brand ?? "",
      description: item.description ?? "",
      imageUrl: item.imageUrl ?? "",
      pricePerDay: item.pricePerDay,
      depositAmount: item.depositAmount,
      status: item.status
    });
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      if (editingId) {
        await equipmentApi.update(editingId, form);
        toast.success("Đã cập nhật thiết bị.");
      } else {
        await equipmentApi.create(form);
        toast.success("Đã thêm thiết bị mới.");
      }
      setFormOpen(false);
      load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Equipment) {
    const ok = await confirm({
      message: `Xoá thiết bị "${item.name}"?`,
      confirmLabel: "Xoá"
    });
    if (!ok) return;
    try {
      await equipmentApi.remove(item.id);
      toast.success("Đã xoá thiết bị.");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  const filtered = equipment.filter((item) => {
    if (!search) return true;
    const term = search.trim().toLowerCase();
    return `${item.name} ${item.brand ?? ""}`.toLowerCase().includes(term);
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-end">
        <Button onClick={openCreateForm}>
          <IconPlus className="h-4 w-4" /> Thêm thiết bị
        </Button>
      </div>

      {formOpen && (
        <Card className="mb-6">
          <h2 className="mb-4 text-sm font-semibold text-brand-navy">
            {editingId ? "Sửa thiết bị" : "Thêm thiết bị mới"}
          </h2>
          <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <Field label="Tên thiết bị" htmlFor="name" required>
              <input
                id="name"
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Field>
            <Field label="Loại" htmlFor="category">
              <select
                id="category"
                className={inputClass}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Equipment["category"] })}
              >
                {Object.entries(equipmentCategoryLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Hãng" htmlFor="brand">
              <input
                id="brand"
                className={inputClass}
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </Field>
            <Field label="Ảnh (URL)" htmlFor="imageUrl">
              <input
                id="imageUrl"
                className={inputClass}
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </Field>
            <Field label="Giá thuê / ngày" htmlFor="pricePerDay" required>
              <input
                id="pricePerDay"
                type="number"
                className={inputClass}
                value={form.pricePerDay}
                onChange={(e) => setForm({ ...form, pricePerDay: Number(e.target.value) })}
                required
              />
            </Field>
            <Field label="Tiền cọc" htmlFor="depositAmount" required>
              <input
                id="depositAmount"
                type="number"
                className={inputClass}
                value={form.depositAmount}
                onChange={(e) => setForm({ ...form, depositAmount: Number(e.target.value) })}
                required
              />
            </Field>
            {editingId && (
              <Field label="Trạng thái" htmlFor="status">
                <select
                  id="status"
                  className={inputClass}
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Equipment["status"] })}
                >
                  {Object.entries(equipmentStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="Mô tả" htmlFor="description">
              <textarea
                id="description"
                className={inputClass}
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>

            {formError && <p className="text-sm text-red-600 sm:col-span-2">{formError}</p>}

            <div className="flex gap-3 sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Đang lưu..." : "Lưu"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>
                Huỷ
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <Card>
          <EmptyState
            icon={<IconCamera className="h-6 w-6" />}
            title="Chưa có thiết bị nào"
            description="Bấm “Thêm thiết bị” để tạo thiết bị đầu tiên."
          />
        </Card>
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Tên</th>
                <th className="px-4 py-3">Loại</th>
                <th className="px-4 py-3 text-right">Giá/ngày</th>
                <th className="px-4 py-3 text-right">Cọc</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-brand-navy">{item.name}</td>
                  <td className="px-4 py-3 text-gray-500">{equipmentCategoryLabels[item.category]}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(item.pricePerDay)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(item.depositAmount)}</td>
                  <td className="px-4 py-3">
                    <Badge className={equipmentStatusBadgeClass[item.status]}>
                      {equipmentStatusLabels[item.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEditForm(item)}>
                        <IconPencil className="h-3.5 w-3.5" /> Sửa
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(item)}>
                        <IconTrash className="h-3.5 w-3.5" /> Xoá
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
