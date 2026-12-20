"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Save,
  UserPlus,
  Users,
  Edit3,
  Trash2,
  Check,
  Briefcase,
  Phone,
  Mail,
  Star,
  Loader2,
} from "lucide-react";

export interface ProjectContact {
  id: number;
  project_id: number;
  name: string;
  designation: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  is_primary: number | boolean;
  notes: string | null;
}

interface ProjectEditAndContactsModalProps {
  project: any;
  initialTab?: "edit" | "contacts";
  onClose: () => void;
  onUpdated: () => void;
  notify: (msg: string) => void;
}

function toDateInputValue(val: any): string {
  if (!val) return "";
  const s = String(val);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function ProjectEditAndContactsModal({
  project,
  initialTab = "edit",
  onClose,
  onUpdated,
  notify,
}: ProjectEditAndContactsModalProps) {
  const [activeTab, setActiveTab] = useState<"edit" | "contacts">(initialTab);
  const [savingProject, setSavingProject] = useState(false);

  // Project edit state
  const [title, setTitle] = useState(project?.title || "");
  const [category, setCategory] = useState(project?.category || "Web Development");
  const [status, setStatus] = useState(project?.status || "in_progress");
  const [clientName, setClientName] = useState(project?.client_name || "");
  const [clientCompany, setClientCompany] = useState(project?.client_company || "");
  const [clientEmail, setClientEmail] = useState(project?.client_email || "");
  const [clientPhone, setClientPhone] = useState(project?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(project?.client_address || "");
  const [handlingPerson, setHandlingPerson] = useState(project?.handling_person || "");
  const [projectFeatures, setProjectFeatures] = useState(project?.project_features || "");
  const [startDate, setStartDate] = useState(toDateInputValue(project?.start_date));
  const [endDate, setEndDate] = useState(toDateInputValue(project?.end_date));
  const [budgetType, setBudgetType] = useState(project?.budget_type || "monthly");
  const [budget, setBudget] = useState(project?.budget != null ? String(project.budget) : "");
  const [monthlyAmount, setMonthlyAmount] = useState(
    project?.monthly_amount != null ? String(project.monthly_amount) : "10000"
  );
  const [monthlyBillingDay, setMonthlyBillingDay] = useState(
    project?.monthly_billing_day != null ? String(project.monthly_billing_day) : "30"
  );
  const [invoiceDescription, setInvoiceDescription] = useState(
    project?.invoice_description || ""
  );
  const [description, setDescription] = useState(project?.description || "");

  // Contacts state
  const [contacts, setContacts] = useState<ProjectContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  // New contact form
  const [newName, setNewName] = useState("");
  const [newDesignation, setNewDesignation] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [newIsPrimary, setNewIsPrimary] = useState(false);
  const [newNotes, setNewNotes] = useState("");

  // Inline edit contact state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesignation, setEditDesignation] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editIsPrimary, setEditIsPrimary] = useState(false);
  const [editNotes, setEditNotes] = useState("");

  const fetchContacts = async () => {
    if (!project?.id) return;
    setLoadingContacts(true);
    try {
      const res = await fetch(`/api/projects/contacts?projectId=${project.id}`);
      const d = await res.json();
      if (d.success) {
        setContacts(d.contacts || []);
      }
    } catch {
      notify("Failed to load contact persons");
    } finally {
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [project?.id]);

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify("Project title is required");
      return;
    }
    setSavingProject(true);
    try {
      const res = await fetch("/api/projects/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_project",
          id: project.id,
          title: title.trim(),
          category,
          status,
          client_name: clientName,
          client_company: clientCompany,
          client_email: clientEmail,
          client_phone: clientPhone,
          client_address: clientAddress,
          handling_person: handlingPerson,
          project_features: projectFeatures,
          start_date: startDate || null,
          end_date: endDate || null,
          budget: budget ? Number(budget) : 0,
          budget_type: budgetType,
          monthly_amount: monthlyAmount ? Number(monthlyAmount) : 0,
          monthly_billing_day: monthlyBillingDay ? Number(monthlyBillingDay) : 30,
          invoice_description: invoiceDescription,
          description,
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message || "Project updated successfully");
        onUpdated();
      } else {
        notify(d.message || "Failed to update project");
      }
    } catch {
      notify("Error updating project");
    } finally {
      setSavingProject(false);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      notify("Contact name is required");
      return;
    }
    setSavingContact(true);
    try {
      const res = await fetch("/api/projects/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_contact",
          project_id: project.id,
          name: newName.trim(),
          designation: newDesignation.trim(),
          email: newEmail.trim(),
          phone: newPhone.trim(),
          whatsapp: newWhatsapp.trim(),
          is_primary: newIsPrimary,
          notes: newNotes.trim(),
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message || "Contact added");
        setNewName("");
        setNewDesignation("");
        setNewEmail("");
        setNewPhone("");
        setNewWhatsapp("");
        setNewIsPrimary(false);
        setNewNotes("");
        await fetchContacts();
      } else {
        notify(d.message || "Failed to add contact");
      }
    } catch {
      notify("Error adding contact");
    } finally {
      setSavingContact(false);
    }
  };

  const startEditingContact = (c: ProjectContact) => {
    setEditingId(c.id);
    setEditName(c.name || "");
    setEditDesignation(c.designation || "");
    setEditEmail(c.email || "");
    setEditPhone(c.phone || "");
    setEditWhatsapp(c.whatsapp || "");
    setEditIsPrimary(Boolean(c.is_primary));
    setEditNotes(c.notes || "");
  };

  const handleUpdateContact = async (contactId: number) => {
    if (!editName.trim()) {
      notify("Contact name is required");
      return;
    }
    setSavingContact(true);
    try {
      const res = await fetch("/api/projects/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_contact",
          id: contactId,
          project_id: project.id,
          name: editName.trim(),
          designation: editDesignation.trim(),
          email: editEmail.trim(),
          phone: editPhone.trim(),
          whatsapp: editWhatsapp.trim(),
          is_primary: editIsPrimary,
          notes: editNotes.trim(),
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message || "Contact updated");
        setEditingId(null);
        await fetchContacts();
      } else {
        notify(d.message || "Failed to update contact");
      }
    } catch {
      notify("Error updating contact");
    } finally {
      setSavingContact(false);
    }
  };

  const handleDeleteContact = async (contactId: number, contactName: string) => {
    if (!confirm(`Delete contact person "${contactName}"?`)) return;
    setSavingContact(true);
    try {
      const res = await fetch("/api/projects/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_contact",
          id: contactId,
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message || "Contact deleted");
        if (editingId === contactId) setEditingId(null);
        await fetchContacts();
      } else {
        notify(d.message || "Failed to delete contact");
      }
    } catch {
      notify("Error deleting contact");
    } finally {
      setSavingContact(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              {project?.title || "Manage Project"}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit project details or manage multiple contact persons for this project
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-800 flex gap-2 bg-slate-900/60">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition flex items-center gap-2 ${
              activeTab === "edit"
                ? "border-indigo-500 text-indigo-400 bg-slate-800/50"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Project
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("contacts")}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition flex items-center gap-2 ${
              activeTab === "contacts"
                ? "border-emerald-500 text-emerald-400 bg-slate-800/50"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Contact Persons ({contacts.length})
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === "edit" ? (
            <form onSubmit={handleSaveProject} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="planning">Planning</option>
                      <option value="in_progress">In Progress</option>
                      <option value="on_hold">On Hold</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Company
                  </label>
                  <input
                    type="text"
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Phone
                  </label>
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Handling Person
                  </label>
                  <input
                    type="text"
                    value={handlingPerson}
                    onChange={(e) => setHandlingPerson(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Address
                  </label>
                  <input
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Project Features
                  </label>
                  <input
                    type="text"
                    value={projectFeatures}
                    onChange={(e) => setProjectFeatures(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Billing Type
                  </label>
                  <select
                    value={budgetType}
                    onChange={(e) => setBudgetType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="monthly">Monthly Retainer</option>
                    <option value="fixed">Fixed Price</option>
                    <option value="hourly">Hourly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Monthly Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={monthlyAmount}
                    onChange={(e) => setMonthlyAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Billing Day (1-31)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={monthlyBillingDay}
                    onChange={(e) => setMonthlyBillingDay(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Total Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Invoice Line Description
                </label>
                <input
                  type="text"
                  value={invoiceDescription}
                  onChange={(e) => setInvoiceDescription(e.target.value)}
                  placeholder="e.g., Software Support & Maintenance"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Project Notes / Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition"
                >
                  {savingProject ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Update / Save Project
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Add Contact Person Form */}
              <form
                onSubmit={handleAddContact}
                className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/80 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                    <UserPlus className="w-4 h-4" />
                    Add Contact Person
                  </h4>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newIsPrimary}
                      onChange={(e) => setNewIsPrimary(e.target.checked)}
                      className="rounded border-slate-600 bg-slate-700 text-emerald-500"
                    />
                    Primary Contact
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Designation / Role"
                    value={newDesignation}
                    onChange={(e) => setNewDesignation(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Phone Number"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp Number"
                    value={newWhatsapp}
                    onChange={(e) => setNewWhatsapp(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Notes (optional)"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingContact}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    {savingContact ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5" />
                    )}
                    Add Contact Person
                  </button>
                </div>
              </form>

              {/* Contact Persons List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Saved Contact Persons ({contacts.length})
                </h4>

                {loadingContacts ? (
                  <div className="py-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading contacts...
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="py-8 text-center rounded-xl border border-dashed border-slate-700 text-slate-400 text-xs">
                    No contact persons added yet. Use the form above to add one or more contacts.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {contacts.map((c) => (
                      <div
                        key={c.id}
                        className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/70"
                      >
                        {editingId === c.id ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-indigo-400">
                                Editing Contact #{c.id}
                              </span>
                              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editIsPrimary}
                                  onChange={(e) => setEditIsPrimary(e.target.checked)}
                                  className="rounded border-slate-600 bg-slate-700 text-emerald-500"
                                />
                                Primary Contact
                              </label>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Full Name *"
                                className="px-3 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                              />
                              <input
                                type="text"
                                value={editDesignation}
                                onChange={(e) => setEditDesignation(e.target.value)}
                                placeholder="Designation"
                                className="px-3 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                              />
                              <input
                                type="email"
                                value={editEmail}
                                onChange={(e) => setEditEmail(e.target.value)}
                                placeholder="Email"
                                className="px-3 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                              />
                              <input
                                type="text"
                                value={editPhone}
                                onChange={(e) => setEditPhone(e.target.value)}
                                placeholder="Phone"
                                className="px-3 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                              />
                              <input
                                type="text"
                                value={editWhatsapp}
                                onChange={(e) => setEditWhatsapp(e.target.value)}
                                placeholder="WhatsApp"
                                className="px-3 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                              />
                              <input
                                type="text"
                                value={editNotes}
                                onChange={(e) => setEditNotes(e.target.value)}
                                placeholder="Notes"
                                className="px-3 py-1.5 bg-slate-900 border border-slate-600 rounded-lg text-xs text-white"
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={savingContact}
                                onClick={() => handleUpdateContact(c.id)}
                                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Save Update
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold text-white">{c.name}</span>
                                {c.designation && (
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                                    {c.designation}
                                  </span>
                                )}
                                {Boolean(c.is_primary) && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold flex items-center gap-1">
                                    <Star className="w-2.5 h-2.5 fill-emerald-400" />
                                    Primary
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                                {c.email && (
                                  <span className="flex items-center gap-1">
                                    <Mail className="w-3 h-3 text-slate-400" />
                                    {c.email}
                                  </span>
                                )}
                                {c.phone && (
                                  <span className="flex items-center gap-1">
                                    <Phone className="w-3 h-3 text-slate-400" />
                                    {c.phone}
                                  </span>
                                )}
                                {c.whatsapp && (
                                  <span className="text-emerald-400">WA: {c.whatsapp}</span>
                                )}
                              </div>
                              {c.notes && (
                                <p className="text-[11px] text-slate-400">{c.notes}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditingContact(c)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1 transition"
                              >
                                <Edit3 className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteContact(c.id, c.name)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1 transition"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
