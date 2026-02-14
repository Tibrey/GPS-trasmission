"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Plus,
  MapPin,
  Zap,
  LogOut,
  Pencil,
  Trash2,
  CheckCircle,
  Map,
  X,
  Save,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getDashboardSummary,
  getPoles,
  getInventory,
  getMaterials,
  createInventory,
  updateInventory,
  deleteInventory,
  verifyInventory,
  addMovement,
} from "../lib/api";

const ROLES = { NORMAL_USER: "NORMAL_USER", ENGINEERING: "ENGINEERING", ADMIN: "ADMIN" };

function formatNrs(n) {
  const num = Number(n);
  return isNaN(num) ? "0.00" : num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [poles, setPoles] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({ material_id: "", project_name: "", quantity: 0, current_status: "Warehouse", assigned_pole_id: "" });
  const [verifyRemarks, setVerifyRemarks] = useState("");
  const [locationData, setLocationData] = useState({ latitude: "", longitude: "", location_label: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      router.replace("/");
      return;
    }
    const load = async () => {
      try {
        const [s, p, inv, mat] = await Promise.all([
          getDashboardSummary(),
          getPoles(),
          getInventory(),
          getMaterials(),
        ]);
        setSummary(s);
        setPoles(p);
        setInventory(inv);
        setMaterials(mat);
        if (s?.project_name && !formData.project_name) setFormData((prev) => ({ ...prev, project_name: s.project_name }));
      } catch (e) {
        if (e.response?.status === 401) router.replace("/");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  useEffect(() => {
    if (summary?.project_name && formData.project_name === "") {
      setFormData((prev) => ({ ...prev, project_name: summary.project_name }));
    }
  }, [summary]);

  const refreshData = async () => {
    try {
      const [s, inv] = await Promise.all([getDashboardSummary(), getInventory()]);
      setSummary(s);
      setInventory(inv);
    } catch (_) {}
  };

  const handleLogout = async () => {
    await logout();
    setShowLogoutModal(false);
    router.replace("/");
  };

  const openAdd = () => {
    setSelectedItem(null);
    setFormData({
      material_id: materials[0]?.id || "",
      project_name: summary?.project_name || "",
      quantity: 0,
      current_status: "Warehouse",
      assigned_pole_id: "",
    });
    setShowAddModal(true);
  };

  const openEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      project_name: item.project_name,
      quantity: item.quantity,
      current_status: item.current_status,
      assigned_pole_id: item.assigned_pole_id || "",
    });
    setShowEditModal(true);
  };

  const openVerify = (item) => {
    setSelectedItem(item);
    setVerifyRemarks("");
    setShowVerifyModal(true);
  };

  const openLocation = (item) => {
    setSelectedItem(item);
    setLocationData({ latitude: "", longitude: "", location_label: "Site" });
    setShowLocationModal(true);
  };

  const handleCreateInventory = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createInventory({
        material_id: formData.material_id,
        project_name: formData.project_name,
        quantity: Number(formData.quantity),
        current_status: formData.current_status,
        assigned_pole_id: formData.assigned_pole_id || null,
      });
      await refreshData();
      setShowAddModal(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateInventory = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      await updateInventory(selectedItem.id, {
        project_name: formData.project_name,
        quantity: Number(formData.quantity),
        current_status: formData.current_status,
        assigned_pole_id: formData.assigned_pole_id || null,
      });
      await refreshData();
      setShowEditModal(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm("Delete this inventory item?")) return;
    try {
      await deleteInventory(item.id);
      await refreshData();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      await verifyInventory(selectedItem.id, { remarks: verifyRemarks });
      await refreshData();
      setShowVerifyModal(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to verify");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddLocation = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    const lat = parseFloat(locationData.latitude);
    const lng = parseFloat(locationData.longitude);
    if (isNaN(lat) || isNaN(lng)) {
      alert("Enter valid latitude and longitude");
      return;
    }
    setSubmitting(true);
    try {
      await addMovement(selectedItem.id, {
        latitude: lat,
        longitude: lng,
        location_label: locationData.location_label || null,
      });
      setShowLocationModal(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to add location");
    } finally {
      setSubmitting(false);
    }
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isEngineering = user?.role === ROLES.ENGINEERING;

  const filteredInventory = inventory.filter(
    (inv) =>
      inv.material_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.project_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-md">
                <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <h1 className="text-xl font-bold text-slate-900">Electrical Line Inventory & GPS</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="px-4 py-2 text-sm font-medium text-blue-600">
                Dashboard
              </Link>
              <div className="h-6 w-px bg-slate-200" />
              <span className="text-sm text-slate-600">{user?.email}</span>
              <span className="text-xs px-2 py-1 bg-slate-100 rounded">{user?.role}</span>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-1">
          {summary?.project_name || "11KV Line Extension"}
        </h2>
        <p className="text-slate-600 text-sm mb-6">Inventory, cost summary and poles</p>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <p className="text-slate-600 text-xs font-medium mb-1">Total Material Cost (Nrs)</p>
            <p className="text-2xl font-bold text-slate-900">{formatNrs(summary?.total_material_cost)}</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <p className="text-slate-600 text-xs font-medium mb-1">Total Labour Cost (Nrs)</p>
            <p className="text-2xl font-bold text-slate-900">{formatNrs(summary?.total_labour_cost)}</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <p className="text-slate-600 text-xs font-medium mb-1">VAT (13%)</p>
            <p className="text-2xl font-bold text-slate-900">{formatNrs(summary?.vat_amount)}</p>
          </div>
          <div className="bg-amber-50/50 rounded-xl p-5 border border-amber-200 shadow-sm">
            <p className="text-slate-700 text-xs font-medium mb-1">Grand Total (Nrs)</p>
            <p className="text-2xl font-bold text-slate-900">{formatNrs(summary?.grand_total)}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm mb-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Poles</h3>
          <div className="flex flex-wrap gap-2">
            {poles.slice(0, 20).map((p) => (
              <span key={p.id} className="px-3 py-1.5 bg-slate-100 rounded-lg text-sm font-medium text-slate-700">
                {p.pole_number}
              </span>
            ))}
            {poles.length > 20 && <span className="text-slate-500 text-sm">+{poles.length - 20} more</span>}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search inventory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>
            {isAdmin && (
              <button onClick={openAdd} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Inventory
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Material Name</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Quantity</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Unit</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Assigned Pole</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 px-4 text-sm text-slate-900">{inv.material_name}</td>
                    <td className="py-3 px-4 text-sm text-slate-700">{inv.quantity}</td>
                    <td className="py-3 px-4 text-sm text-slate-700">{inv.material_unit}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${inv.current_status === "Verified" ? "bg-emerald-50 text-emerald-700" : inv.current_status === "Installed" ? "bg-blue-50 text-blue-700" : inv.current_status === "In Transit" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-700"}`}>
                        {inv.current_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-700">{inv.assigned_pole_number || "—"}</td>
                    <td className="py-3 px-4 flex items-center gap-2">
                      <Link href={`/map/${inv.id}`} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Map className="w-3.5 h-3.5" /> View on Map
                      </Link>
                      {isAdmin && (
                        <>
                          <button onClick={() => openEdit(inv)} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded" title="Edit"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => openLocation(inv)} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded" title="Update Location"><MapPin className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(inv)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </>
                      )}
                      {isEngineering && (
                        <button onClick={() => openVerify(inv)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg">
                          <CheckCircle className="w-3.5 h-3.5" /> Verify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Sign out?</h3>
            <p className="text-slate-500 text-sm mb-6">You will need to sign back in to access the dashboard.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutModal(false)} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-sm">Cancel</button>
              <button onClick={handleLogout} className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold text-sm">Sign Out</button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">Add Inventory</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateInventory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Material</label>
                <select value={formData.material_id} onChange={(e) => setFormData((p) => ({ ...p, material_id: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900" required>
                  {materials.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project name</label>
                <input type="text" value={formData.project_name} onChange={(e) => setFormData((p) => ({ ...p, project_name: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                <input type="number" min="0" value={formData.quantity} onChange={(e) => setFormData((p) => ({ ...p, quantity: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={formData.current_status} onChange={(e) => setFormData((p) => ({ ...p, current_status: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900">
                  <option value="Warehouse">Warehouse</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Installed">Installed</option>
                  <option value="Verified">Verified</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Assigned pole</label>
                <select value={formData.assigned_pole_id} onChange={(e) => setFormData((p) => ({ ...p, assigned_pole_id: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900">
                  <option value="">—</option>
                  {poles.map((p) => <option key={p.id} value={p.id}>{p.pole_number}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"><Save className="w-4 h-4" /> Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">Edit Inventory</h3>
              <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdateInventory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project name</label>
                <input type="text" value={formData.project_name} onChange={(e) => setFormData((p) => ({ ...p, project_name: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                <input type="number" min="0" value={formData.quantity} onChange={(e) => setFormData((p) => ({ ...p, quantity: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={formData.current_status} onChange={(e) => setFormData((p) => ({ ...p, current_status: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900">
                  <option value="Warehouse">Warehouse</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Installed">Installed</option>
                  <option value="Verified">Verified</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Assigned pole</label>
                <select value={formData.assigned_pole_id} onChange={(e) => setFormData((p) => ({ ...p, assigned_pole_id: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900">
                  <option value="">—</option>
                  {poles.map((p) => <option key={p.id} value={p.id}>{p.pole_number}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"><Save className="w-4 h-4" /> Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVerifyModal && selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">Verify: {selectedItem.material_name}</h3>
              <button onClick={() => setShowVerifyModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Remarks (optional)</label>
                <textarea value={verifyRemarks} onChange={(e) => setVerifyRemarks(e.target.value)} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-500" rows={3} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowVerifyModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4" /> Verify</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLocationModal && selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">Add GPS location</h3>
              <button onClick={() => setShowLocationModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddLocation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Latitude</label>
                <input type="text" placeholder="e.g. 27.7172" value={locationData.latitude} onChange={(e) => setLocationData((p) => ({ ...p, latitude: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Longitude</label>
                <input type="text" placeholder="e.g. 85.324" value={locationData.longitude} onChange={(e) => setLocationData((p) => ({ ...p, longitude: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Label (Warehouse / Route / Site)</label>
                <select value={locationData.location_label} onChange={(e) => setLocationData((p) => ({ ...p, location_label: e.target.value }))} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900">
                  <option value="Warehouse">Warehouse</option>
                  <option value="Route">Route</option>
                  <option value="Site">Site</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowLocationModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold">Add Location</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
