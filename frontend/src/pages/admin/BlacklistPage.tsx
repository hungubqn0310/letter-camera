import { useEffect, useState, type FormEvent } from "react";
import { blacklistApi, getApiErrorMessage } from "../../services/api";
import type { BlacklistEntry } from "../../types";
import { formatDate } from "../../utils/format";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import AdminSearchInput from "../../components/AdminSearchInput";
import { IconAlertCircle, IconPlus, IconTrash } from "../../components/icons";
import { useAdminHeader } from "../../context/AdminHeaderContext";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";

const emptyForm = { name: "", idCardNumber: "", phone: "", note: "" };

export default function BlacklistPage() {
  const [entries, setEntries] = useState<BlacklistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const toast = useToast();
  const confirm = useConfirm();

  useAdminHeader(
    "Danh Sách Cảnh Báo",
    <AdminSearchInput value={search} onChange={setSearch} placeholder="Tìm tên, SĐT, CCCD..." />
  );

  function load() {
    setLoading(true);
    blacklistApi
      .list()
      .then((res) => setEntries(res.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreateForm() {
    setForm(emptyForm);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.idCardNumber.trim() && !form.phone.trim()) {
      setFormError("Cần ít nhất SĐT hoặc số CCCD để đối chiếu.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await blacklistApi.create({
        name: form.name,
        idCardNumber: form.idCardNumber || null,
        phone: form.phone || null,
        note: form.note || null
      });
      toast.success("Đã thêm vào danh sách cảnh báo.");
      setFormOpen(false);
      load();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(entry: BlacklistEntry) {
    const ok = await confirm({
      message: `Bỏ "${entry.name}" khỏi danh sách cảnh báo?`,
      confirmLabel: "Xoá"
    });
    if (!ok) return;
    try {
      await blacklistApi.remove(entry.id);
      toast.success("Đã xoá khỏi danh sách cảnh báo.");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  const filtered = entries.filter((entry) => {
    if (!search) return true;
    const term = search.trim().toLowerCase();
    return `${entry.name} ${entry.phone ?? ""} ${entry.idCardNumber ?? ""}`.toLowerCase().includes(term);
  });

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <p className="max-w-2xl text-sm text-gray-500">
          Khi tên/SĐT/CCCD của khách khớp danh sách này, hệ thống chỉ <strong>cảnh báo</strong> cho admin ở
          đơn hàng/khách hàng — không tự động chặn đặt lịch.
        </p>
        <Button onClick={openCreateForm} className="shrink-0">
          <IconPlus className="h-4 w-4" /> Thêm cảnh báo
        </Button>
      </div>

      {formOpen && (
        <Card className="mb-6">
          <h2 className="mb-4 text-sm font-semibold text-brand-navy">Thêm khách cần cảnh báo</h2>
          <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <Field label="Tên" htmlFor="name" required>
              <input
                id="name"
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Field>
            <Field label="Số điện thoại" htmlFor="phone">
              <input
                id="phone"
                className={inputClass}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="Số CCCD" htmlFor="idCardNumber">
              <input
                id="idCardNumber"
                className={inputClass}
                value={form.idCardNumber}
                onChange={(e) => setForm({ ...form, idCardNumber: e.target.value })}
              />
            </Field>
            <Field label="Ghi chú (nguồn tin, lý do...)" htmlFor="note">
              <input
                id="note"
                className={inputClass}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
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
            icon={<IconAlertCircle className="h-6 w-6" />}
            title="Chưa có khách nào trong danh sách cảnh báo"
            description="Bấm “Thêm cảnh báo” để thêm khách cần lưu ý."
          />
        </Card>
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Tên</th>
                <th className="px-4 py-3">SĐT</th>
                <th className="px-4 py-3">Số CCCD</th>
                <th className="px-4 py-3">Ghi chú</th>
                <th className="px-4 py-3">Ngày thêm</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr key={entry.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-brand-navy">
                    <span className="flex items-center gap-1.5">
                      <IconAlertCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                      {entry.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{entry.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-500">{entry.idCardNumber ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-500">{entry.note ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(entry.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="danger" size="sm" onClick={() => handleDelete(entry)}>
                      <IconTrash className="h-3.5 w-3.5" /> Xoá
                    </Button>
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
