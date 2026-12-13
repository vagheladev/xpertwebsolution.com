"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Edit,
  FileText,
  Filter,
  FolderKanban,
  Landmark,
  Loader2,
  Mail,
  Plus,
  Receipt,
  Search,
  Send,
  Settings2,
  Sparkles,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { COMPANY_INFO } from "@/data/company";
import { downloadInvoicePdf } from "@/lib/downloadPdf";

export interface LedgerEntry {
  id: number;
  transaction_date: string;
  type: "income" | "expense";
  category: string;
  amount: number | string;
  payment_mode: string;
  reference_no?: string | null;
  party_name?: string | null;
  project_id?: number | null;
  project_name?: string | null;
  description?: string | null;
  created_at?: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  client_name?: string | null;
  category?: string | null;
  status?: string | null;
}

export interface LedgerParty {
  id: number;
  party_name: string;
  linked_project_ids: number[];
  linked_projects: ProjectItem[];
  default_category: string;
  default_payment_mode: string;
  contact_info?: string;
  notes?: string;
  tx_count: number;
  total_income: number;
  total_expense: number;
  last_tx_date?: string | null;
}

export interface LedgerPaymentMode {
  id: number;
  mode_name: string;
  account_type: string;
  bank_details?: string;
  opening_balance: number;
  tx_count: number;
  total_income: number;
  total_expense: number;
  net_flow: number;
  current_balance: number;
  period_tx_count?: number;
  period_income?: number;
  period_expense?: number;
  period_net?: number;
}

export interface LedgerCategory {
  id: number;
  category_name: string;
  default_type: "income" | "expense" | "both";
  description?: string;
  is_active?: number;
  tx_count: number;
  total_income: number;
  total_expense: number;
}

interface PaymentDraftRow {
  localId: string;
  type: "income" | "expense";
  category: string;
  amount: string;
  payment_mode: string;
  project_id: string;
  reference_no: string;
  description: string;
  party_override: string;
}

interface Props {
  expenses: LedgerEntry[];
  projects: ProjectItem[];
  stats: any;
  currentUser: any;
  notify: (msg: string) => void;
  onRefresh: () => void;
  onDeleteExpense: (id: number) => void;
  formatDateMMDDYYYY: (d: any) => string;
  openAddSignal?: number;
  openPdfSignal?: number;
}

const FALLBACK_CATEGORIES = [
  "Client Payment",
  "Project Milestone",
  "AMC / Retainer",
  "Hosting / Domain",
  "Server Hosting",
  "Salary",
  "Office Rent",
  "Software License",
  "Marketing / Ads",
  "Miscellaneous",
];

const FALLBACK_MODES = ["Bank Transfer", "UPI", "Credit Card", "Cash", "Cheque"];
const ACCOUNT_TYPES = ["Bank Account", "UPI", "Card", "Cash", "Other"];

function toIsoDate(d: any): string {
  if (!d) return "";
  if (typeof d === "string") {
    const m = d.match(/^(\d{4}-\d{2}-\d{2})/);
    if (m) return m[1];
  }
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return "";
  return dt.toISOString().slice(0, 10);
}

function formatINR(val: number | string, decimals = 2): string {
  const num = Number(val) || 0;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: decimals === 0 ? 0 : 0,
    maximumFractionDigits: decimals,
  });
}

function createDraftRow(overrides?: Partial<PaymentDraftRow>): PaymentDraftRow {
  return {
    localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: "income",
    category: "Client Payment",
    amount: "",
    payment_mode: "Bank Transfer",
    project_id: "",
    reference_no: "",
    description: "",
    party_override: "",
    ...overrides,
  };
}

export function ExpensesLedgerView({
  expenses,
  projects,
  stats,
  currentUser,
  notify,
  onRefresh,
  onDeleteExpense,
  formatDateMMDDYYYY,
  openAddSignal = 0,
  openPdfSignal = 0,
}: Props) {
  // Parties & Masters state
  const [parties, setParties] = useState<LedgerParty[]>([]);
  const [partiesLoading, setPartiesLoading] = useState(false);
  const [paymentModes, setPaymentModes] = useState<LedgerPaymentMode[]>([]);
  const [categories, setCategories] = useState<LedgerCategory[]>([]);
  const [allCategories, setAllCategories] = useState<LedgerCategory[]>([]);

  // Main table filters
  const [searchPartyText, setSearchPartyText] = useState("");
  const [selectedPartyFilter, setSelectedPartyFilter] = useState("ALL");
  const [selectedModeFilter, setSelectedModeFilter] = useState("ALL");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "income" | "expense">("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Add/Update Ledger Transaction Modal
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null);
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [txPartyInput, setTxPartyInput] = useState("");
  const [showPartySuggestions, setShowPartySuggestions] = useState(false);
  const [draftRows, setDraftRows] = useState<PaymentDraftRow[]>([createDraftRow()]);
  const [savingTx, setSavingTx] = useState(false);

  // Manage Parties Modal
  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [partyManagerSearch, setPartyManagerSearch] = useState("");
  const [editingParty, setEditingParty] = useState<LedgerParty | null>(null);
  const [pmName, setPmName] = useState("");
  const [pmContact, setPmContact] = useState("");
  const [pmCategory, setPmCategory] = useState("Client Payment");
  const [pmMode, setPmMode] = useState("Bank Transfer");
  const [pmNotes, setPmNotes] = useState("");
  const [pmProjectIds, setPmProjectIds] = useState<number[]>([]);
  const [pmProjectSearch, setPmProjectSearch] = useState("");
  const [pmSyncTransactions, setPmSyncTransactions] = useState(true);
  const [savingParty, setSavingParty] = useState(false);

  // Manage Payment Modes & Categories Modal
  const [mastersModalOpen, setMastersModalOpen] = useState(false);
  const [masterTab, setMasterTab] = useState<"payment_mode" | "category">("payment_mode");
  const [editingMode, setEditingMode] = useState<LedgerPaymentMode | null>(null);
  const [mmName, setMmName] = useState("");
  const [mmAccountType, setMmAccountType] = useState("Bank Account");
  const [mmBankDetails, setMmBankDetails] = useState("");
  const [mmOpeningBalance, setMmOpeningBalance] = useState("0");
  const [mmSyncTransactions, setMmSyncTransactions] = useState(true);
  const [editingCategory, setEditingCategory] = useState<LedgerCategory | null>(null);
  const [cmName, setCmName] = useState("");
  const [cmDefaultType, setCmDefaultType] = useState<"income" | "expense" | "both">("both");
  const [cmDescription, setCmDescription] = useState("");
  const [cmSyncTransactions, setCmSyncTransactions] = useState(true);
  const [savingMaster, setSavingMaster] = useState(false);

  // Statement PDF & Send to Email Modal
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfFromDate, setPdfFromDate] = useState("");
  const [pdfToDate, setPdfToDate] = useState("");
  const [pdfPartyName, setPdfPartyName] = useState("ALL");
  const [pdfPartyQuery, setPdfPartyQuery] = useState("");
  const [pdfPaymentMode, setPdfPaymentMode] = useState("ALL");
  const [pdfCategory, setPdfCategory] = useState("ALL");
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Email Statement section inside Statement Modal
  const [emailPanelOpen, setEmailPanelOpen] = useState(false);
  const [emailTo, setEmailTo] = useState(COMPANY_INFO.email);
  const [emailCc, setEmailCc] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  const loadParties = useCallback(async () => {
    setPartiesLoading(true);
    try {
      const res = await fetch("/api/admin/ledger-parties");
      const data = await res.json();
      if (data.success && Array.isArray(data.parties)) {
        setParties(data.parties);
      }
    } catch (err) {
      console.error("Failed to fetch ledger parties:", err);
    } finally {
      setPartiesLoading(false);
    }
  }, []);

  const loadMasters = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      if (selectedPartyFilter !== "ALL") params.set("party", selectedPartyFilter);
      const res = await fetch(`/api/admin/ledger-masters?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.paymentModes)) setPaymentModes(data.paymentModes);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.allCategories)) setAllCategories(data.allCategories);
        else if (Array.isArray(data.categories)) setAllCategories(data.categories);
      }
    } catch (err) {
      console.error("Failed to fetch ledger masters:", err);
    }
  }, [fromDate, toDate, selectedPartyFilter]);

  useEffect(() => {
    loadParties();
  }, [loadParties]);

  useEffect(() => {
    loadMasters();
  }, [loadMasters]);

  // Listen to top header button triggers
  useEffect(() => {
    if (openAddSignal > 0) handleOpenAddTx();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAddSignal]);

  useEffect(() => {
    if (openPdfSignal > 0) handleOpenStatementModal(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPdfSignal]);

  // Master option lists with fallback to any custom historical values
  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    if (categories.length > 0) {
      for (const c of categories) {
        map.set(c.category_name.toLowerCase(), c.category_name);
      }
    } else {
      for (const f of FALLBACK_CATEGORIES) map.set(f.toLowerCase(), f);
    }
    for (const e of expenses) {
      const clean = (e.category || "").trim();
      if (clean && !map.has(clean.toLowerCase())) map.set(clean.toLowerCase(), clean);
    }
    return Array.from(map.values());
  }, [categories, expenses]);

  const paymentModeOptions = useMemo(() => {
    const map = new Map<string, string>();
    if (paymentModes.length > 0) {
      for (const m of paymentModes) {
        map.set(m.mode_name.toLowerCase(), m.mode_name);
      }
    } else {
      for (const f of FALLBACK_MODES) map.set(f.toLowerCase(), f);
    }
    for (const e of expenses) {
      const clean = (e.payment_mode || "").trim();
      if (clean && !map.has(clean.toLowerCase())) map.set(clean.toLowerCase(), clean);
    }
    return Array.from(map.values());
  }, [paymentModes, expenses]);

  // Combined unique party names
  const allPartyNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of parties) {
      const clean = p.party_name.trim();
      if (clean) map.set(clean.toLowerCase(), clean);
    }
    for (const e of expenses) {
      const clean = (e.party_name || "").trim();
      if (clean && !map.has(clean.toLowerCase())) {
        map.set(clean.toLowerCase(), clean);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [parties, expenses]);

  const matchedParty = useMemo(() => {
    const q = txPartyInput.trim().toLowerCase();
    if (!q) return null;
    return parties.find((p) => p.party_name.trim().toLowerCase() === q) || null;
  }, [parties, txPartyInput]);

  const autocompleteParties = useMemo(() => {
    const q = txPartyInput.trim().toLowerCase();
    if (!q) return parties.slice(0, 8);
    return parties.filter((p) => p.party_name.toLowerCase().includes(q)).slice(0, 10);
  }, [parties, txPartyInput]);

  const projectById = useMemo(() => {
    const m = new Map<number, ProjectItem>();
    for (const p of projects) m.set(Number(p.id), p);
    return m;
  }, [projects]);

  // Total opening balance across modes (or selected mode)
  const activeOpeningBalance = useMemo(() => {
    if (selectedPartyFilter !== "ALL" || selectedCategoryFilter !== "ALL") return 0;
    if (selectedModeFilter !== "ALL") {
      const found = paymentModes.find(
        (m) => m.mode_name.trim().toLowerCase() === selectedModeFilter.trim().toLowerCase()
      );
      return Number(found?.opening_balance || 0);
    }
    return paymentModes.reduce((sum, m) => sum + Number(m.opening_balance || 0), 0);
  }, [paymentModes, selectedModeFilter, selectedPartyFilter, selectedCategoryFilter]);

  const totalAllOpeningBalance = useMemo(
    () => paymentModes.reduce((sum, m) => sum + Number(m.opening_balance || 0), 0),
    [paymentModes]
  );

  // Filtered ledger rows
  const filteredExpenses = useMemo(() => {
    const search = searchPartyText.trim().toLowerCase();
    return expenses.filter((entry) => {
      if (selectedPartyFilter !== "ALL") {
        const pName = (entry.party_name || "").trim().toLowerCase();
        if (pName !== selectedPartyFilter.trim().toLowerCase()) return false;
      }
      if (selectedModeFilter !== "ALL") {
        const mName = (entry.payment_mode || "").trim().toLowerCase();
        if (mName !== selectedModeFilter.trim().toLowerCase()) return false;
      }
      if (selectedCategoryFilter !== "ALL") {
        const cName = (entry.category || "").trim().toLowerCase();
        if (cName !== selectedCategoryFilter.trim().toLowerCase()) return false;
      }
      if (typeFilter !== "ALL" && entry.type !== typeFilter) return false;

      const iso = toIsoDate(entry.transaction_date);
      if (fromDate && iso && iso < fromDate) return false;
      if (toDate && iso && iso > toDate) return false;

      if (search) {
        const haystack = [
          entry.party_name,
          entry.category,
          entry.payment_mode,
          entry.reference_no,
          entry.project_name,
          entry.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  }, [
    expenses,
    selectedPartyFilter,
    selectedModeFilter,
    selectedCategoryFilter,
    typeFilter,
    fromDate,
    toDate,
    searchPartyText,
  ]);

  // Bank-style chronological running balance map for the currently visible scope
  const { runningBalanceById, openingForView, closingForView } = useMemo(() => {
    const isAccountPassbook =
      selectedPartyFilter === "ALL" &&
      selectedCategoryFilter === "ALL" &&
      typeFilter === "ALL" &&
      !searchPartyText.trim();

    let opening = isAccountPassbook ? activeOpeningBalance : 0;

    // Add net flow before `fromDate` in the same Payment Mode scope if viewing account passbook
    if (isAccountPassbook && fromDate) {
      for (const e of expenses) {
        if (
          selectedModeFilter !== "ALL" &&
          (e.payment_mode || "").trim().toLowerCase() !== selectedModeFilter.trim().toLowerCase()
        ) {
          continue;
        }
        const iso = toIsoDate(e.transaction_date);
        if (iso && iso < fromDate) {
          const amt = Number(e.amount) || 0;
          opening += e.type === "income" ? amt : -amt;
        }
      }
    }

    const chronological = [...filteredExpenses].sort((a, b) => {
      const da = toIsoDate(a.transaction_date);
      const db = toIsoDate(b.transaction_date);
      if (da !== db) return da.localeCompare(db);
      return a.id - b.id;
    });

    const map = new Map<number, number>();
    let running = opening;
    for (const entry of chronological) {
      const amt = Number(entry.amount) || 0;
      running += entry.type === "income" ? amt : -amt;
      map.set(entry.id, running);
    }

    return { runningBalanceById: map, openingForView: opening, closingForView: running };
  }, [
    filteredExpenses,
    expenses,
    activeOpeningBalance,
    selectedPartyFilter,
    selectedCategoryFilter,
    selectedModeFilter,
    typeFilter,
    searchPartyText,
    fromDate,
  ]);

  const filteredTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const e of filteredExpenses) {
      const amt = Number(e.amount) || 0;
      if (e.type === "income") income += amt;
      else expense += amt;
    }
    return {
      income,
      expense,
      net: income - expense,
      count: filteredExpenses.length,
    };
  }, [filteredExpenses]);

  const hasActiveFilters = Boolean(
    searchPartyText.trim() ||
      selectedPartyFilter !== "ALL" ||
      selectedModeFilter !== "ALL" ||
      selectedCategoryFilter !== "ALL" ||
      typeFilter !== "ALL" ||
      fromDate ||
      toDate
  );

  // ==================== TRANSACTION MODAL HANDLERS ====================

  const handleSelectPartySuggestion = (party: LedgerParty) => {
    setTxPartyInput(party.party_name);
    setShowPartySuggestions(false);

    const linkedIds = party.linked_project_ids || [];
    setDraftRows((prev) =>
      prev.map((row, idx) => {
        const nextRow = { ...row };
        if (party.default_category && (row.category === "Client Payment" || !row.category)) {
          nextRow.category = party.default_category;
        }
        if (party.default_payment_mode && (row.payment_mode === "Bank Transfer" || !row.payment_mode)) {
          nextRow.payment_mode = party.default_payment_mode;
        }
        if (linkedIds.length > 0 && (!row.project_id || idx < linkedIds.length)) {
          const picked = linkedIds[idx % linkedIds.length];
          if (picked) nextRow.project_id = String(picked);
        }
        return nextRow;
      })
    );
  };

  const handleOpenAddTx = () => {
    setEditingEntry(null);
    setTxDate(new Date().toISOString().slice(0, 10));
    const prefillParty = selectedPartyFilter !== "ALL" ? selectedPartyFilter : "";
    setTxPartyInput(prefillParty);
    const foundParty = prefillParty
      ? parties.find((p) => p.party_name.toLowerCase() === prefillParty.toLowerCase())
      : null;

    const defaultMode =
      selectedModeFilter !== "ALL"
        ? selectedModeFilter
        : foundParty?.default_payment_mode || paymentModeOptions[0] || "Bank Transfer";
    const defaultCat =
      selectedCategoryFilter !== "ALL"
        ? selectedCategoryFilter
        : foundParty?.default_category || categoryOptions[0] || "Client Payment";

    setDraftRows([
      createDraftRow({
        category: defaultCat,
        payment_mode: defaultMode,
        project_id: foundParty?.linked_project_ids?.[0]
          ? String(foundParty.linked_project_ids[0])
          : "",
      }),
    ]);
    setShowPartySuggestions(false);
    setTxModalOpen(true);
  };

  const handleOpenEditTx = (entry: LedgerEntry) => {
    setEditingEntry(entry);
    setTxDate(toIsoDate(entry.transaction_date) || new Date().toISOString().slice(0, 10));
    setTxPartyInput(entry.party_name || "");
    setDraftRows([
      createDraftRow({
        type: entry.type || "income",
        category: entry.category || categoryOptions[0] || "Client Payment",
        amount: String(entry.amount || ""),
        payment_mode: entry.payment_mode || paymentModeOptions[0] || "Bank Transfer",
        project_id: entry.project_id ? String(entry.project_id) : "",
        reference_no: entry.reference_no || "",
        description: entry.description || "",
      }),
    ]);
    setShowPartySuggestions(false);
    setTxModalOpen(true);
  };

  const handleAddMorePaymentRow = () => {
    const linkedIds = matchedParty?.linked_project_ids || [];
    const usedIds = new Set(draftRows.map((r) => Number(r.project_id)).filter(Boolean));
    const nextLinkedId = linkedIds.find((id) => !usedIds.has(id)) ?? linkedIds[0] ?? null;

    setDraftRows((prev) => [
      ...prev,
      createDraftRow({
        type: prev[0]?.type || "income",
        category: matchedParty?.default_category || prev[0]?.category || categoryOptions[0] || "Client Payment",
        payment_mode:
          matchedParty?.default_payment_mode || prev[0]?.payment_mode || paymentModeOptions[0] || "Bank Transfer",
        project_id: nextLinkedId ? String(nextLinkedId) : "",
      }),
    ]);
  };

  const handleUpdateDraftRow = (localId: string, patch: Partial<PaymentDraftRow>) => {
    setDraftRows((prev) =>
      prev.map((row) => (row.localId === localId ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveDraftRow = (localId: string) => {
    setDraftRows((prev) => (prev.length > 1 ? prev.filter((r) => r.localId !== localId) : prev));
  };

  const modalBatchTotals = useMemo(() => {
    let credit = 0;
    let debit = 0;
    for (const r of draftRows) {
      const a = Number(r.amount) || 0;
      if (r.type === "income") credit += a;
      else debit += a;
    }
    return { credit, debit };
  }, [draftRows]);

  const handleSaveTransactionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txDate) {
      alert("Please select a transaction date.");
      return;
    }

    const validRows = draftRows.filter((r) => Number(r.amount) > 0);
    if (validRows.length === 0) {
      alert("Please enter an amount greater than 0.");
      return;
    }

    setSavingTx(true);
    try {
      if (editingEntry) {
        const row = validRows[0];
        const projIdNum = row.project_id ? Number(row.project_id) : null;
        const projTitle = projIdNum ? projectById.get(projIdNum)?.title || null : null;

        const res = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update_expense_income",
            actorId: currentUser?.id,
            actorName: currentUser?.name || "Admin",
            id: editingEntry.id,
            transaction_date: txDate,
            type: row.type,
            category: row.category,
            amount: row.amount,
            payment_mode: row.payment_mode,
            party_name: txPartyInput.trim(),
            project_id: projIdNum,
            project_name: projTitle,
            reference_no: row.reference_no,
            description: row.description,
          }),
        });
        const d = await res.json();
        if (d.success) {
          notify(d.message || "Ledger transaction updated!");
          setTxModalOpen(false);
          onRefresh();
          loadParties();
          loadMasters();
        } else {
          alert(d.message || "Failed to update ledger transaction");
        }
      } else {
        const payloadEntries = validRows.map((row) => {
          const projIdNum = row.project_id ? Number(row.project_id) : null;
          const projTitle = projIdNum ? projectById.get(projIdNum)?.title || null : null;
          const effectiveParty = (row.party_override || txPartyInput).trim();
          return {
            transaction_date: txDate,
            type: row.type,
            category: row.category,
            amount: row.amount,
            payment_mode: row.payment_mode,
            party_name: effectiveParty,
            project_id: projIdNum,
            project_name: projTitle,
            reference_no: row.reference_no,
            description: row.description,
          };
        });

        const res = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "add_expense_income",
            actorId: currentUser?.id,
            actorName: currentUser?.name || "Admin",
            transaction_date: txDate,
            party_name: txPartyInput.trim(),
            entries: payloadEntries,
          }),
        });
        const d = await res.json();
        if (d.success) {
          notify(d.message || "Ledger transaction(s) saved!");
          setTxModalOpen(false);
          onRefresh();
          loadParties();
          loadMasters();
        } else {
          alert(d.message || "Failed to save ledger transaction");
        }
      }
    } catch (err: any) {
      alert(err.message || "Error saving transaction");
    } finally {
      setSavingTx(false);
    }
  };

  // ==================== PARTY MANAGER HANDLERS ====================

  const resetPartyForm = () => {
    setEditingParty(null);
    setPmName("");
    setPmContact("");
    setPmCategory(categoryOptions[0] || "Client Payment");
    setPmMode(paymentModeOptions[0] || "Bank Transfer");
    setPmNotes("");
    setPmProjectIds([]);
    setPmProjectSearch("");
    setPmSyncTransactions(true);
  };

  const handleOpenEditParty = (p: LedgerParty) => {
    setEditingParty(p);
    setPmName(p.party_name);
    setPmContact(p.contact_info || "");
    setPmCategory(p.default_category || categoryOptions[0] || "Client Payment");
    setPmMode(p.default_payment_mode || paymentModeOptions[0] || "Bank Transfer");
    setPmNotes(p.notes || "");
    setPmProjectIds(p.linked_project_ids || []);
    setPmSyncTransactions(true);
  };

  const handleTogglePartyProject = (projectId: number) => {
    setPmProjectIds((prev) =>
      prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId]
    );
  };

  const handleSaveParty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pmName.trim()) {
      alert("Party Name is required");
      return;
    }
    setSavingParty(true);
    try {
      const method = editingParty ? "PUT" : "POST";
      const res = await fetch("/api/admin/ledger-parties", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingParty?.id,
          party_name: pmName.trim(),
          linked_project_ids: pmProjectIds,
          default_category: pmCategory,
          default_payment_mode: pmMode,
          contact_info: pmContact.trim(),
          notes: pmNotes.trim(),
          syncTransactions: pmSyncTransactions,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        resetPartyForm();
        await loadParties();
        if (editingParty && pmSyncTransactions) onRefresh();
      } else {
        alert(d.message || "Failed to save party");
      }
    } catch (err: any) {
      alert(err.message || "Error saving party");
    } finally {
      setSavingParty(false);
    }
  };

  const handleDeleteParty = async (party: LedgerParty) => {
    if (
      !confirm(
        `Delete "${party.party_name}" from Party Directory? (Existing financial ledger records will be preserved.)`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/ledger-parties?id=${party.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: party.id,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        if (editingParty?.id === party.id) resetPartyForm();
        if (selectedPartyFilter.toLowerCase() === party.party_name.toLowerCase()) {
          setSelectedPartyFilter("ALL");
        }
        loadParties();
      } else {
        alert(d.message || "Failed to delete party");
      }
    } catch (err: any) {
      alert(err.message || "Error deleting party");
    }
  };

  const filteredManagerParties = useMemo(() => {
    const q = partyManagerSearch.trim().toLowerCase();
    if (!q) return parties;
    return parties.filter((p) => {
      const inName = p.party_name.toLowerCase().includes(q);
      const inProj = (p.linked_projects || []).some((lp) =>
        (lp.title || "").toLowerCase().includes(q)
      );
      return inName || inProj;
    });
  }, [parties, partyManagerSearch]);

  const filteredModalProjects = useMemo(() => {
    const q = pmProjectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        (p.title || "").toLowerCase().includes(q) ||
        (p.client_name || "").toLowerCase().includes(q)
    );
  }, [projects, pmProjectSearch]);

  // ==================== PAYMENT MODES & CATEGORIES CRUD HANDLERS ====================

  const resetModeForm = () => {
    setEditingMode(null);
    setMmName("");
    setMmAccountType("Bank Account");
    setMmBankDetails("");
    setMmOpeningBalance("0");
    setMmSyncTransactions(true);
  };

  const handleOpenEditMode = (m: LedgerPaymentMode) => {
    setEditingMode(m);
    setMmName(m.mode_name);
    setMmAccountType(m.account_type || "Bank Account");
    setMmBankDetails(m.bank_details || "");
    setMmOpeningBalance(String(m.opening_balance ?? 0));
    setMmSyncTransactions(true);
  };

  const resetCategoryForm = () => {
    setEditingCategory(null);
    setCmName("");
    setCmDefaultType("both");
    setCmDescription("");
    setCmSyncTransactions(true);
  };

  const handleOpenEditCategory = (c: LedgerCategory) => {
    setEditingCategory(c);
    setCmName(c.category_name);
    setCmDefaultType(c.default_type || "both");
    setCmDescription(c.description || "");
    setCmSyncTransactions(true);
  };

  const handleSaveMasterMode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mmName.trim()) return;
    setSavingMaster(true);
    try {
      const method = editingMode ? "PUT" : "POST";
      const res = await fetch("/api/admin/ledger-masters", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "payment_mode",
          id: editingMode?.id,
          mode_name: mmName.trim(),
          account_type: mmAccountType,
          bank_details: mmBankDetails.trim(),
          opening_balance: Number(mmOpeningBalance) || 0,
          syncTransactions: mmSyncTransactions,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        resetModeForm();
        await loadMasters();
        if (editingMode && mmSyncTransactions) {
          onRefresh();
          loadParties();
        }
      } else {
        alert(d.message || "Failed to save payment mode");
      }
    } finally {
      setSavingMaster(false);
    }
  };

  const handleDeleteMasterMode = async (m: LedgerPaymentMode) => {
    if (!confirm(`Delete Payment Mode "${m.mode_name}"? Existing transactions remain preserved.`)) {
      return;
    }
    const res = await fetch(`/api/admin/ledger-masters?kind=payment_mode&id=${m.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "payment_mode",
        id: m.id,
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      if (editingMode?.id === m.id) resetModeForm();
      if (selectedModeFilter.toLowerCase() === m.mode_name.toLowerCase()) {
        setSelectedModeFilter("ALL");
      }
      loadMasters();
    } else {
      alert(d.message || "Failed to delete payment mode");
    }
  };

  const handleSaveMasterCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmName.trim()) return;
    setSavingMaster(true);
    try {
      const method = editingCategory ? "PUT" : "POST";
      const res = await fetch("/api/admin/ledger-masters", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "category",
          id: editingCategory?.id,
          category_name: cmName.trim(),
          default_type: cmDefaultType,
          description: cmDescription.trim(),
          syncTransactions: cmSyncTransactions,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message);
        resetCategoryForm();
        await loadMasters();
        if (editingCategory && cmSyncTransactions) {
          onRefresh();
          loadParties();
        }
      } else {
        alert(d.message || "Failed to save category");
      }
    } finally {
      setSavingMaster(false);
    }
  };

  const handleToggleCategoryStatus = async (c: LedgerCategory) => {
    const nextActive = c.is_active === 0 ? 1 : 0;
    try {
      const res = await fetch("/api/admin/ledger-masters", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "category",
          id: c.id,
          category_name: c.category_name,
          default_type: c.default_type,
          description: c.description || "",
          is_active: nextActive,
          syncTransactions: false,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(`Category "${c.category_name}" is now ${nextActive === 1 ? "Active" : "Inactive"}.`);
        loadMasters();
      } else {
        notify(data.message || "Failed to update category status");
      }
    } catch (err: any) {
      notify(err.message || "Error updating category status");
    }
  };

  const handleDeleteMasterCategory = async (c: LedgerCategory) => {
    if (!confirm(`Delete Category "${c.category_name}"? Existing transactions remain preserved.`)) {
      return;
    }
    const res = await fetch(`/api/admin/ledger-masters?kind=category&id=${c.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "category",
        id: c.id,
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      if (editingCategory?.id === c.id) resetCategoryForm();
      if (selectedCategoryFilter.toLowerCase() === c.category_name.toLowerCase()) {
        setSelectedCategoryFilter("ALL");
      }
      loadMasters();
    } else {
      alert(d.message || "Failed to delete category");
    }
  };

  // ==================== PDF & EMAIL STATEMENT HANDLERS ====================

  const handleOpenStatementModal = (openEmailInitially = false) => {
    setPdfFromDate(fromDate || "");
    setPdfToDate(toDate || "");
    setPdfPartyName(selectedPartyFilter || "ALL");
    setPdfPartyQuery("");
    setPdfPaymentMode(selectedModeFilter || "ALL");
    setPdfCategory(selectedCategoryFilter || "ALL");

    // Pre-fill recipient email if party has a saved email in contact_info
    const pObj =
      selectedPartyFilter !== "ALL"
        ? parties.find((p) => p.party_name.toLowerCase() === selectedPartyFilter.toLowerCase())
        : null;
    const contactEmail = pObj?.contact_info && pObj.contact_info.includes("@") ? pObj.contact_info : "";
    setEmailTo(contactEmail || COMPANY_INFO.email);
    setEmailCc("");
    setEmailSubject("");
    setEmailMessage("");
    setEmailPanelOpen(openEmailInitially);
    setPdfModalOpen(true);
  };

  const applyPdfPreset = (preset: "this_month" | "last_month" | "last_30" | "all") => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = now.getMonth();
    if (preset === "all") {
      setPdfFromDate("");
      setPdfToDate("");
      return;
    }
    if (preset === "this_month") {
      setPdfFromDate(new Date(yyyy, mm, 1).toISOString().slice(0, 10));
      setPdfToDate(now.toISOString().slice(0, 10));
      return;
    }
    if (preset === "last_month") {
      setPdfFromDate(new Date(yyyy, mm - 1, 1).toISOString().slice(0, 10));
      setPdfToDate(new Date(yyyy, mm, 0).toISOString().slice(0, 10));
      return;
    }
    if (preset === "last_30") {
      setPdfFromDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
      setPdfToDate(now.toISOString().slice(0, 10));
    }
  };

  const { pdfStatementRows, pdfOpeningBalance, pdfTotals } = useMemo(() => {
    const searchQ = pdfPartyQuery.trim().toLowerCase();
    const isBankScope = pdfPartyName === "ALL" && !searchQ && pdfCategory === "ALL";

    let opening = 0;
    if (isBankScope) {
      if (pdfPaymentMode !== "ALL") {
        const m = paymentModes.find(
          (pm) => pm.mode_name.trim().toLowerCase() === pdfPaymentMode.trim().toLowerCase()
        );
        opening = Number(m?.opening_balance || 0);
      } else {
        opening = totalAllOpeningBalance;
      }

      if (pdfFromDate) {
        for (const entry of expenses) {
          if (
            pdfPaymentMode !== "ALL" &&
            (entry.payment_mode || "").trim().toLowerCase() !== pdfPaymentMode.trim().toLowerCase()
          ) {
            continue;
          }
          const iso = toIsoDate(entry.transaction_date);
          if (iso && iso < pdfFromDate) {
            const amt = Number(entry.amount) || 0;
            opening += entry.type === "income" ? amt : -amt;
          }
        }
      }
    }

    const matched = expenses
      .filter((entry) => {
        const pName = (entry.party_name || "").trim();
        if (pdfPartyName !== "ALL" && pName.toLowerCase() !== pdfPartyName.trim().toLowerCase()) {
          return false;
        }
        if (pdfPartyName === "ALL" && searchQ && !pName.toLowerCase().includes(searchQ)) {
          return false;
        }
        if (
          pdfPaymentMode !== "ALL" &&
          (entry.payment_mode || "").trim().toLowerCase() !== pdfPaymentMode.trim().toLowerCase()
        ) {
          return false;
        }
        if (
          pdfCategory !== "ALL" &&
          (entry.category || "").trim().toLowerCase() !== pdfCategory.trim().toLowerCase()
        ) {
          return false;
        }
        const iso = toIsoDate(entry.transaction_date);
        if (pdfFromDate && iso && iso < pdfFromDate) return false;
        if (pdfToDate && iso && iso > pdfToDate) return false;
        return true;
      })
      .sort((a, b) => {
        const da = toIsoDate(a.transaction_date);
        const db = toIsoDate(b.transaction_date);
        if (da !== db) return da.localeCompare(db);
        return a.id - b.id;
      });

    let running = opening;
    let income = 0;
    let expense = 0;
    const withBalances = matched.map((row) => {
      const amt = Number(row.amount) || 0;
      if (row.type === "income") {
        income += amt;
        running += amt;
      } else {
        expense += amt;
        running -= amt;
      }
      return { ...row, runningBalance: running };
    });

    return {
      pdfStatementRows: withBalances,
      pdfOpeningBalance: opening,
      pdfTotals: { income, expense, net: income - expense, closing: running },
    };
  }, [
    expenses,
    paymentModes,
    totalAllOpeningBalance,
    pdfPartyName,
    pdfPartyQuery,
    pdfPaymentMode,
    pdfCategory,
    pdfFromDate,
    pdfToDate,
  ]);

  const handleDownloadStatementPdf = async () => {
    if (pdfStatementRows.length === 0) {
      alert("No transactions found for the selected filters.");
      return;
    }
    setDownloadingPdf(true);
    try {
      const partySlug =
        pdfPartyName !== "ALL"
          ? pdfPartyName.replace(/[^a-zA-Z0-9]+/g, "_")
          : pdfPartyQuery.trim()
          ? pdfPartyQuery.trim().replace(/[^a-zA-Z0-9]+/g, "_")
          : "All_Parties";
      const fromPart = pdfFromDate || "Start";
      const toPart = pdfToDate || new Date().toISOString().slice(0, 10);
      const filename = `XWS_Bank_Ledger_${partySlug}_${fromPart}_to_${toPart}.pdf`;
      await downloadInvoicePdf("ledger-pdf-statement", filename);
      notify(`Downloaded PDF statement: ${filename}`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSendStatementEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTo.trim()) {
      alert("Please enter a recipient email address.");
      return;
    }
    if (pdfStatementRows.length === 0) {
      alert("No matching ledger entries to send.");
      return;
    }
    setSendingEmail(true);
    try {
      const res = await fetch("/api/admin/ledger-statement-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: emailTo.trim(),
          cc: emailCc.trim(),
          subject: emailSubject.trim(),
          customMessage: emailMessage.trim(),
          fromDate: pdfFromDate,
          toDate: pdfToDate,
          partyName: pdfPartyName,
          partyQuery: pdfPartyQuery.trim(),
          paymentMode: pdfPaymentMode,
          category: pdfCategory,
          actorId: currentUser?.id,
          actorName: currentUser?.name || "Admin",
        }),
      });
      const d = await res.json();
      if (d.success) {
        notify(d.message || "Bank statement sent via email!");
        setEmailPanelOpen(false);
      } else {
        alert(d.message || "Failed to send email statement");
      }
    } catch (err: any) {
      alert(err.message || "Error sending email statement");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDownloadCsv = () => {
    const list = filteredExpenses;
    if (list.length === 0) {
      alert("No transactions to export for current filters.");
      return;
    }
    const headers = [
      "ID",
      "Date (MM-DD-YYYY)",
      "Type",
      "Category",
      "Party Name",
      "Project",
      "Payment Mode",
      "Debit (INR)",
      "Credit (INR)",
      "Balance (INR)",
      "Reference",
      "Description",
    ];
    const rows = list.map((e) => [
      e.id,
      formatDateMMDDYYYY(e.transaction_date),
      e.type.toUpperCase(),
      `"${(e.category || "").replace(/"/g, '""')}"`,
      `"${(e.party_name || "").replace(/"/g, '""')}"`,
      `"${(e.project_name || "").replace(/"/g, '""')}"`,
      `"${(e.payment_mode || "").replace(/"/g, '""')}"`,
      e.type === "expense" ? e.amount : 0,
      e.type === "income" ? e.amount : 0,
      runningBalanceById.get(e.id) ?? 0,
      `"${(e.reference_no || "").replace(/"/g, '""')}"`,
      `"${(e.description || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute(
      "download",
      `XWS_Bank_Passbook_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const linkedProjectIdsSet = useMemo(
    () => new Set(matchedParty?.linked_project_ids || []),
    [matchedParty]
  );

  const totalCreditsAll = Number(stats ? stats.totalIncome : filteredTotals.income);
  const totalDebitsAll = Number(stats ? stats.totalExpenses : filteredTotals.expense);
  const totalBankBalanceAll = totalAllOpeningBalance + totalCreditsAll - totalDebitsAll;

  return (
    <div className="bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-6">
      {/* Top Hero Header & Primary Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold mb-2">
            <Landmark className="w-3.5 h-3.5" />
            <span>Bank Passbook Ledger • Party, Project & Payment Mode Accounting</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Daily Bank Ledger & Account Statements
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track Bank/UPI balances by Payment Mode, manage Categories & Parties, log multi-payments per day, and export PDF or Email statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMasterTab("payment_mode");
              resetModeForm();
              resetCategoryForm();
              setMastersModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Settings2 className="w-4 h-4" />
            <span>Modes &amp; Banks</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMasterTab("category");
              resetCategoryForm();
              setMastersModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Tag className="w-4 h-4" />
            <span>Add / View Categories</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetPartyForm();
              setPartyModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>Parties ({parties.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenStatementModal(false)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenStatementModal(true)}
            className="px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Send Statement to Mail</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddTx}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add / Multi-Payment</span>
          </button>
        </div>
      </div>

      {/* Top Bank KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Total Credits (Deposits)</span>
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-2 tabular-nums">
            ₹{formatINR(totalCreditsAll)}
          </div>
          <span className="text-[11px] text-emerald-700/80 mt-1">All-time credits across modes</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/70 border border-rose-200/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800">Total Debits (Withdrawals)</span>
            <span className="p-2 rounded-xl bg-rose-100 text-rose-700">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-rose-700 mt-2 tabular-nums">
            ₹{formatINR(totalDebitsAll)}
          </div>
          <span className="text-[11px] text-rose-700/80 mt-1">All-time payouts & expenses</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Total Closing Balance</span>
            <span className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700">
              <Landmark className="w-4 h-4" />
            </span>
          </div>
          <div
            className={`text-xl sm:text-2xl font-extrabold mt-2 tabular-nums ${
              totalBankBalanceAll >= 0 ? "text-slate-900" : "text-rose-700"
            }`}
          >
            ₹{formatINR(totalBankBalanceAll)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1">
            Opening ₹{formatINR(totalAllOpeningBalance)} + Net Cashflow
          </span>
        </div>

        <div
          onClick={() => {
            resetPartyForm();
            setPartyModalOpen(true);
          }}
          className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 hover:border-indigo-300 cursor-pointer transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-900">Parties, Modes & Categories</span>
            <span className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
              <Building2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-indigo-700 mt-2 tabular-nums">
            {parties.length} Parties
          </div>
          <span className="text-[11px] text-indigo-700/80 mt-1 font-medium">
            {paymentModes.length} Payment Modes • {categories.length} Categories
          </span>
        </div>
      </div>

      {/* Bank Passbook: Check Total Payment Using Payment Mode */}
      <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-800 uppercase tracking-wide">
              Total Payment by Payment Mode (Bank / UPI / Cash Accounts)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {selectedModeFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedModeFilter("ALL")}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Show All Modes
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMasterTab("payment_mode");
                resetModeForm();
                setMastersModalOpen(true);
              }}
              className="text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-100/70 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200"
            >
              + Add / Edit Payment Modes
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {paymentModes.map((mode) => {
            const isSelected =
              selectedModeFilter.toLowerCase() === mode.mode_name.trim().toLowerCase();
            const showPeriod = Boolean(fromDate || toDate || selectedPartyFilter !== "ALL");
            const dispIn = showPeriod ? Number(mode.period_income || 0) : mode.total_income;
            const dispOut = showPeriod ? Number(mode.period_expense || 0) : mode.total_expense;
            const dispCount = showPeriod ? Number(mode.period_tx_count || 0) : mode.tx_count;

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() =>
                  setSelectedModeFilter(isSelected ? "ALL" : mode.mode_name)
                }
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? "bg-slate-900 text-black border-slate-900 shadow-md"
                    : "bg-white text-slate-900 border-slate-200 hover:border-indigo-300 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs sm:text-sm truncate">
                      {mode.mode_name}
                    </div>
                    <div
                      className={`text-[10px] font-semibold mt-0.5 truncate ${
                        isSelected ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {mode.account_type} • {dispCount} txns
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      isSelected
                        ? "bg-emerald-500 text-black"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {isSelected ? "Active" : "View"}
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/60 space-y-1 text-[11px] tabular-nums w-full">
                  <div className="flex justify-between">
                    <span className={isSelected ? "text-emerald-300" : "text-emerald-700"}>
                      Credit:
                    </span>
                    <span className="font-bold">₹{formatINR(dispIn)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isSelected ? "text-rose-300" : "text-rose-600"}>
                      Debit:
                    </span>
                    <span className="font-bold">₹{formatINR(dispOut)}</span>
                  </div>
                  <div
                    className={`flex justify-between pt-1 border-t ${
                      isSelected ? "border-slate-700" : "border-slate-100"
                    } font-extrabold text-xs`}
                  >
                    <span>Balance:</span>
                    <span>₹{formatINR(mode.current_balance)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <span>Search & Filter Bank Passbook</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchPartyText("");
                setSelectedPartyFilter("ALL");
                setSelectedModeFilter("ALL");
                setSelectedCategoryFilter("ALL");
                setTypeFilter("ALL");
                setFromDate("");
                setToDate("");
              }}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 self-start sm:self-auto flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          {/* Search Party / Ref / Project */}
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchPartyText}
              onChange={(e) => setSearchPartyText(e.target.value)}
              placeholder="Search Party, project, UTR..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Party Name Filter */}
          <div className="lg:col-span-2">
            <select
              value={selectedPartyFilter}
              onChange={(e) => setSelectedPartyFilter(e.target.value)}
              className="w-full px-2.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
            >
              <option value="ALL">All Parties ({allPartyNames.length})</option>
              {allPartyNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Mode Filter */}
          <div className="lg:col-span-2">
            <select
              value={selectedModeFilter}
              onChange={(e) => setSelectedModeFilter(e.target.value)}
              className="w-full px-2.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
            >
              <option value="ALL">All Payment Modes</option>
              {paymentModeOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-2">
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
            >
              <option value="ALL">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="lg:col-span-1">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full px-2 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
            >
              <option value="ALL">Dr/Cr</option>
              <option value="income">Cr</option>
              <option value="expense">Dr</option>
            </select>
          </div>

          {/* From & To Date */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-1.5">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              title="From Date"
              className="w-full px-2 py-2.5 rounded-xl bg-white border border-slate-300 text-[11px] text-slate-900"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              title="To Date"
              className="w-full px-2 py-2.5 rounded-xl bg-white border border-slate-300 text-[11px] text-slate-900"
            />
          </div>
        </div>

        {/* Passbook Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs">
          <div className="text-slate-600 font-medium">
            Showing <strong className="text-slate-900">{filteredTotals.count}</strong> of{" "}
            <strong className="text-slate-900">{expenses.length}</strong> entries
            {selectedModeFilter !== "ALL" && (
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 text-black font-semibold">
                Account: {selectedModeFilter}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <span className="text-slate-600 font-semibold">
              Opening: ₹{formatINR(openingForView)}
            </span>
            <span className="text-emerald-700 font-bold">
              Credits: ₹{formatINR(filteredTotals.income)}
            </span>
            <span className="text-rose-700 font-bold">
              Debits: ₹{formatINR(filteredTotals.expense)}
            </span>
            <span
              className={`font-extrabold px-2 py-0.5 rounded-md ${
                closingForView >= 0
                  ? "bg-indigo-50 text-indigo-900 border border-indigo-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              Closing Bal: ₹{formatINR(closingForView)}
            </span>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredExpenses.length === 0 ? (
        <div className="p-10 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
          <Receipt className="w-10 h-10 text-slate-400 mx-auto" />
          <h4 className="text-base font-bold text-slate-800">No ledger transactions found</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try clearing filters or record new deposits/withdrawals under a Party Name and Payment Mode.
          </p>
          <button
            type="button"
            onClick={handleOpenAddTx}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Ledger Transaction</span>
          </button>
        </div>
      ) : (
        <>
          {/* MOBILE BANK PASSBOOK CARDS */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredExpenses.map((entry) => {
              const isIncome = entry.type === "income";
              const runBal = runningBalanceById.get(entry.id) ?? 0;
              return (
                <div
                  key={entry.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isIncome
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {isIncome ? "Cr / Deposit" : "Dr / Payout"}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {formatDateMMDDYYYY(entry.transaction_date)}
                        </span>
                      </div>

                      <div className="font-bold text-slate-900 text-sm truncate">
                        {entry.party_name ? (
                          <button
                            type="button"
                            onClick={() => setSelectedPartyFilter(entry.party_name || "ALL")}
                            className="hover:text-indigo-600 underline-offset-2 hover:underline text-left"
                          >
                            {entry.party_name}
                          </button>
                        ) : (
                          <span className="text-slate-400 font-normal">No Party Name</span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <div
                        className={`text-base font-extrabold ${
                          isIncome ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {isIncome ? "+" : "-"}₹{formatINR(entry.amount)}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">
                        Bal: ₹{formatINR(runBal)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                      {entry.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedModeFilter(entry.payment_mode || "ALL")}
                      className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-semibold"
                    >
                      {entry.payment_mode}
                    </button>
                    {entry.project_name && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                        {entry.project_name}
                      </span>
                    )}
                    {entry.reference_no && (
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 font-mono">
                        Ref: {entry.reference_no}
                      </span>
                    )}
                  </div>

                  {entry.description && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                      {entry.description}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleOpenEditTx(entry)}
                      className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(entry.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* DESKTOP BANK PASSBOOK TABLE */}
          <div className="hidden md:block rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Particulars (Party & Project)</th>
                    <th className="py-3.5 px-4">Category & Payment Mode</th>
                    <th className="py-3.5 px-4 text-right">Debit (Dr)</th>
                    <th className="py-3.5 px-4 text-right">Credit (Cr)</th>
                    <th className="py-3.5 px-4 text-right">Balance (₹)</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.map((entry) => {
                    const runBal = runningBalanceById.get(entry.id) ?? 0;
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 font-semibold whitespace-nowrap">
                          {formatDateMMDDYYYY(entry.transaction_date)}
                        </td>

                        <td className="py-3.5 px-4">
                          {entry.party_name ? (
                            <button
                              type="button"
                              onClick={() => setSelectedPartyFilter(entry.party_name || "ALL")}
                              title="Filter by this party"
                              className="font-bold text-slate-900 hover:text-indigo-700 transition-colors text-left"
                            >
                              {entry.party_name}
                            </button>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                          {entry.project_name && (
                            <div className="mt-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-semibold">
                                <FolderKanban className="w-3 h-3" />
                                <span>{entry.project_name}</span>
                              </span>
                            </div>
                          )}
                          {entry.description && (
                            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1 max-w-[230px]">
                              {entry.description}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800 text-xs">{entry.category}</div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <button
                              type="button"
                              onClick={() => setSelectedModeFilter(entry.payment_mode || "ALL")}
                              className="px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold"
                            >
                              {entry.payment_mode}
                            </button>
                            {entry.reference_no && (
                              <span className="text-[11px] font-mono text-slate-500">
                                Ref: {entry.reference_no}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm font-bold text-rose-600 tabular-nums whitespace-nowrap">
                          {entry.type === "expense" ? `₹${formatINR(entry.amount)}` : "—"}
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                          {entry.type === "income" ? `₹${formatINR(entry.amount)}` : "—"}
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                          ₹{formatINR(runBal)}
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditTx(entry)}
                              className="p-2 rounded-lg text-sky-600 hover:bg-sky-50 transition-colors"
                              title="Edit Ledger Transaction"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteExpense(entry.id)}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete Ledger Transaction"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ==================== MODAL 1: ADD / UPDATE LEDGER TRANSACTION ==================== */}
      {txModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xl text-slate-900">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {editingEntry ? "Update Ledger Transaction" : "Add/Update Ledger Transaction"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Party Names auto-save for instant lookup. Manage Payment Modes & Categories directly, or click{" "}
                  <strong className="text-emerald-700">+ Add More Payment</strong> for batch day entries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTxModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTransactionSubmit} className="space-y-5 mt-4">
              {/* Date & Smart Party Autocomplete Header */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Transaction Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 font-mono focus:outline-none focus:border-emerald-600"
                  />
                  <div className="text-[11px] text-slate-500 mt-1 font-mono">
                    Format: <strong className="text-emerald-700">{formatDateMMDDYYYY(txDate)}</strong>
                  </div>
                </div>

                {/* Party Name with Autocomplete */}
                <div className="sm:col-span-8 relative">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Party Name (Client / Vendor)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setTxModalOpen(false);
                        resetPartyForm();
                        setPartyModalOpen(true);
                      }}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Manage Parties →
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={txPartyInput}
                      onFocus={() => setShowPartySuggestions(true)}
                      onBlur={() => setTimeout(() => setShowPartySuggestions(false), 180)}
                      onChange={(e) => {
                        setTxPartyInput(e.target.value);
                        setShowPartySuggestions(true);
                      }}
                      placeholder="Type 2+ letters to auto-get saved Party Name or enter new..."
                      className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                    {txPartyInput && (
                      <button
                        type="button"
                        onClick={() => setTxPartyInput("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {showPartySuggestions && autocompleteParties.length > 0 && (
                      <div className="absolute z-30 left-0 right-0 mt-1 max-h-52 overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl divide-y divide-slate-100">
                        {autocompleteParties.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onMouseDown={(ev) => {
                              ev.preventDefault();
                              handleSelectPartySuggestion(p);
                            }}
                            className="w-full px-3.5 py-2.5 text-left hover:bg-indigo-50/70 flex items-center justify-between gap-2 transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                {p.party_name}
                              </div>
                              {p.linked_projects && p.linked_projects.length > 0 && (
                                <div className="text-[11px] text-indigo-700 truncate">
                                  Projects: {p.linked_projects.map((lp) => lp.title).join(", ")}
                                </div>
                              )}
                            </div>
                            <span className="shrink-0 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                              {p.linked_project_ids?.length || 0} proj
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {txPartyInput.trim() && !matchedParty && (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <Sparkles className="w-3 h-3" />
                      <span>
                        <strong>{txPartyInput.trim()}</strong> will be auto-saved for next time.
                      </span>
                    </div>
                  )}

                  {matchedParty && (
                    <div className="mt-2 space-y-1.5">
                      <div className="text-[11px] font-semibold text-indigo-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Recognized Party •{" "}
                          {matchedParty.linked_projects.length > 0
                            ? "Click a linked project below:"
                            : "Select a project below to auto-link"}
                        </span>
                      </div>
                      {matchedParty.linked_projects.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {matchedParty.linked_projects.map((lp) => {
                            const selectedInFirst = draftRows[0]?.project_id === String(lp.id);
                            return (
                              <button
                                key={lp.id}
                                type="button"
                                onClick={() =>
                                  handleUpdateDraftRow(draftRows[0].localId, {
                                    project_id: String(lp.id),
                                  })
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                                  selectedInFirst
                                    ? "bg-indigo-600 text-black border-indigo-600 shadow-sm"
                                    : "bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50"
                                }`}
                              >
                                {lp.title}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Rows */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    {editingEntry
                      ? "Transaction Details"
                      : `Payments for ${formatDateMMDDYYYY(txDate)} (${draftRows.length})`}
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMasterTab("payment_mode");
                        resetModeForm();
                        setMastersModalOpen(true);
                      }}
                      className="text-[11px] font-bold text-amber-700 hover:underline"
                    >
                      + Edit Modes/Categories
                    </button>
                    {!editingEntry && (
                      <button
                        type="button"
                        onClick={handleAddMorePaymentRow}
                        className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add More Payment</span>
                      </button>
                    )}
                  </div>
                </div>

                {draftRows.map((row, index) => {
                  const linkedForParty = matchedParty?.linked_projects || [];
                  const otherProjects = projects.filter((p) => !linkedProjectIdsSet.has(p.id));

                  return (
                    <div
                      key={row.localId}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 relative"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-800">
                          {editingEntry ? `Entry #${editingEntry.id}` : `Payment #${index + 1}`}
                        </span>
                        {!editingEntry && draftRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftRow(row.localId)}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {/* Type */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Type *
                          </label>
                          <select
                            value={row.type}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, {
                                type: e.target.value as "income" | "expense",
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-900 font-semibold"
                          >
                            <option value="income">Credit / Income (+)</option>
                            <option value="expense">Debit / Expense (-)</option>
                          </select>
                        </div>

                        {/* Amount */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Amount (INR) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={row.amount}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, { amount: e.target.value })
                            }
                            placeholder="25000"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 font-mono font-bold focus:outline-none focus:border-emerald-600"
                          />
                        </div>

                        {/* Project */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Project {linkedForParty.length > 0 ? "(Linked First)" : "(Auto-links)"}
                          </label>
                          <select
                            value={row.project_id}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, { project_id: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="">General / No Specific Project</option>
                            {linkedForParty.length > 0 && (
                              <optgroup label={`Linked to ${matchedParty?.party_name}`}>
                                {linkedForParty.map((lp) => (
                                  <option key={`linked-${lp.id}`} value={String(lp.id)}>
                                    ★ {lp.title}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            <optgroup label={linkedForParty.length > 0 ? "Other Projects" : "All Projects"}>
                              {otherProjects.map((proj) => (
                                <option key={proj.id} value={String(proj.id)}>
                                  {proj.title}
                                  {proj.client_name ? ` (${proj.client_name})` : ""}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        </div>

                        {/* Dynamic Category */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-bold text-slate-600">
                              Category
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setMasterTab("category");
                                resetCategoryForm();
                                setMastersModalOpen(true);
                              }}
                              className="text-[10px] font-bold text-indigo-600 hover:underline"
                            >
                              Manage
                            </button>
                          </div>
                          <select
                            value={row.category}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, { category: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900"
                          >
                            {categoryOptions.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Dynamic Payment Mode */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-bold text-slate-600">
                              Payment Mode / Bank
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setMasterTab("payment_mode");
                                resetModeForm();
                                setMastersModalOpen(true);
                              }}
                              className="text-[10px] font-bold text-indigo-600 hover:underline"
                            >
                              Manage
                            </button>
                          </div>
                          <select
                            value={row.payment_mode}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, { payment_mode: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900"
                          >
                            {paymentModeOptions.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Reference / UTR */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Reference / UTR / Cheque No.
                          </label>
                          <input
                            type="text"
                            value={row.reference_no}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, { reference_no: e.target.value })
                            }
                            placeholder="e.g. UTR-881923"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className={!editingEntry && draftRows.length > 1 ? "sm:col-span-7" : "sm:col-span-12"}>
                          <input
                            type="text"
                            value={row.description}
                            onChange={(e) =>
                              handleUpdateDraftRow(row.localId, { description: e.target.value })
                            }
                            placeholder="Payment description / remarks..."
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400"
                          />
                        </div>
                        {!editingEntry && draftRows.length > 1 && (
                          <div className="sm:col-span-5">
                            <input
                              type="text"
                              value={row.party_override}
                              onChange={(e) =>
                                handleUpdateDraftRow(row.localId, { party_override: e.target.value })
                              }
                              placeholder={
                                txPartyInput.trim()
                                  ? `Party (default: ${txPartyInput.trim()})`
                                  : "Optional row Party Name"
                              }
                              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                  <span className="font-bold text-slate-700">Total Rows: {draftRows.length}</span>
                  {modalBatchTotals.credit > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      Credit: ₹{formatINR(modalBatchTotals.credit)}
                    </span>
                  )}
                  {modalBatchTotals.debit > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold border border-rose-200">
                      Debit: ₹{formatINR(modalBatchTotals.debit)}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTxModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingTx}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    {savingTx ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    <span>
                      {editingEntry
                        ? "Update Entry"
                        : draftRows.length > 1
                        ? `Save All (${draftRows.length}) Payments`
                        : "Save Entry"}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL 2: MANAGE PARTIES ==================== */}
      {partyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xl text-slate-900">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Party Name Directory & Multi-Project Links
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Search, add, update, or delete Party Names and assign multiple projects to each Party.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPartyModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5">
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={partyManagerSearch}
                      onChange={(e) => setPartyManagerSearch(e.target.value)}
                      placeholder="Search Party Name or project..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={resetPartyForm}
                    className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-black text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>New</span>
                  </button>
                </div>

                <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
                  {partiesLoading && filteredManagerParties.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">Loading parties...</div>
                  ) : filteredManagerParties.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                      No matching Party Names found.
                    </div>
                  ) : (
                    filteredManagerParties.map((p) => (
                      <div
                        key={p.id}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          editingParty?.id === p.id
                            ? "bg-indigo-50/70 border-indigo-400"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-slate-900 truncate">
                              {p.party_name}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {p.tx_count} txns • In: ₹{formatINR(p.total_income)} • Out: ₹{formatINR(p.total_expense)}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenEditParty(p)}
                              className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteParty(p)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {p.linked_projects && p.linked_projects.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {p.linked_projects.map((lp) => (
                              <span
                                key={lp.id}
                                className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold"
                              >
                                {lp.title}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={handleSaveParty}
                className="lg:col-span-6 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {editingParty ? `Edit Party: ${editingParty.party_name}` : "Add New Party Name"}
                  </h4>
                  {editingParty && (
                    <button
                      type="button"
                      onClick={resetPartyForm}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      + Switch to Add New
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Party Name *</label>
                  <input
                    type="text"
                    required
                    value={pmName}
                    onChange={(e) => setPmName(e.target.value)}
                    placeholder="e.g. Acme Exports Pvt Ltd"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Default Category
                    </label>
                    <select
                      value={pmCategory}
                      onChange={(e) => setPmCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    >
                      {categoryOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Default Mode
                    </label>
                    <select
                      value={pmMode}
                      onChange={(e) => setPmMode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    >
                      {paymentModeOptions.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Contact Email / Phone / GST (Email used as default when sending statements)
                  </label>
                  <input
                    type="text"
                    value={pmContact}
                    onChange={(e) => setPmContact(e.target.value)}
                    placeholder="client@company.com or phone/GST"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-700">
                      Link Projects ({pmProjectIds.length} selected)
                    </label>
                    <input
                      type="text"
                      value={pmProjectSearch}
                      onChange={(e) => setPmProjectSearch(e.target.value)}
                      placeholder="Filter projects..."
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] text-slate-800 w-36"
                    />
                  </div>
                  <div className="max-h-36 overflow-y-auto rounded-xl bg-white border border-slate-200 p-2 space-y-1">
                    {filteredModalProjects.length === 0 ? (
                      <div className="text-[11px] text-slate-400 py-3 text-center">
                        No projects available
                      </div>
                    ) : (
                      filteredModalProjects.map((proj) => {
                        const checked = pmProjectIds.includes(proj.id);
                        return (
                          <label
                            key={proj.id}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer text-xs transition-colors ${
                              checked
                                ? "bg-indigo-50 text-indigo-900 font-semibold"
                                : "hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleTogglePartyProject(proj.id)}
                              className="rounded border-slate-300 text-indigo-600"
                            />
                            <span className="truncate">{proj.title}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>

                {editingParty && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pmSyncTransactions}
                      onChange={(e) => setPmSyncTransactions(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Update past ledger entries if Party Name is renamed</span>
                  </label>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPartyModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingParty}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-black text-xs font-bold flex items-center gap-1.5"
                  >
                    {savingParty && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingParty ? "Update Party" : "Save Party"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 3: MANAGE PAYMENT MODES & CATEGORIES (ADD / UPDATE / DELETE) ==================== */}
      {mastersModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xl text-slate-900 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Manage Payment Modes (Banks) & Categories
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add, update, or delete Bank Accounts / Payment Modes (with Opening Balance) and Ledger Categories.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMastersModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMasterTab("payment_mode")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                  masterTab === "payment_mode"
                    ? "bg-slate-900 text-black border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                <Landmark className="w-4 h-4" />
                <span>Payment Modes / Banks ({paymentModes.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setMasterTab("category")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                  masterTab === "category"
                    ? "bg-slate-900 text-black border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>All Categories ({allCategories.length})</span>
              </button>
            </div>

            {masterTab === "payment_mode" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {paymentModes.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 ${
                        editingMode?.id === m.id
                          ? "bg-amber-50/70 border-amber-400"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{m.mode_name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                            {m.account_type}
                          </span>
                        </div>
                        {m.bank_details && (
                          <div className="text-[11px] text-slate-500 mt-0.5">{m.bank_details}</div>
                        )}
                        <div className="text-[11px] text-slate-600 mt-1 tabular-nums">
                          Opening: <strong>₹{formatINR(m.opening_balance)}</strong> • Credits: ₹
                          {formatINR(m.total_income)} • Debits: ₹{formatINR(m.total_expense)} •{" "}
                          <strong className="text-slate-900">
                            Closing: ₹{formatINR(m.current_balance)}
                          </strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditMode(m)}
                          className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50"
                          title="Edit Payment Mode"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMasterMode(m)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="Delete Payment Mode"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleSaveMasterMode}
                  className="lg:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-slate-900">
                      {editingMode ? `Edit Mode: ${editingMode.mode_name}` : "Add Payment Mode / Bank"}
                    </h4>
                    {editingMode && (
                      <button
                        type="button"
                        onClick={resetModeForm}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        + Add New
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mode / Bank Account Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={mmName}
                      onChange={(e) => setMmName(e.target.value)}
                      placeholder="e.g. HDFC Current A/c, GPay UPI"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Account Type</label>
                      <select
                        value={mmAccountType}
                        onChange={(e) => setMmAccountType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                      >
                        {ACCOUNT_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Opening Balance (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={mmOpeningBalance}
                        onChange={(e) => setMmOpeningBalance(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Account / IFSC / UPI Details
                    </label>
                    <input
                      type="text"
                      value={mmBankDetails}
                      onChange={(e) => setMmBankDetails(e.target.value)}
                      placeholder="Optional A/c ending or UPI ID"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    />
                  </div>

                  {editingMode && (
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mmSyncTransactions}
                        onChange={(e) => setMmSyncTransactions(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                      <span>Update historical ledger transactions if renamed</span>
                    </label>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={savingMaster}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-black text-xs font-bold flex items-center gap-1.5"
                    >
                      {savingMaster && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{editingMode ? "Update Payment Mode" : "Add Payment Mode"}</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {(allCategories.length > 0 ? allCategories : categories).map((c) => {
                    const isCatActive = c.is_active !== 0;
                    return (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 ${
                        editingCategory?.id === c.id
                          ? "bg-amber-50/70 border-amber-400"
                          : isCatActive
                          ? "bg-white border-slate-200"
                          : "bg-slate-50 border-slate-200 opacity-75"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{c.category_name}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              c.default_type === "income"
                                ? "bg-emerald-50 text-emerald-700"
                                : c.default_type === "expense"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {c.default_type}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isCatActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {isCatActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        {c.description && (
                          <div className="text-[11px] text-slate-500 mt-0.5">{c.description}</div>
                        )}
                        <div className="text-[11px] text-slate-600 mt-1 tabular-nums">
                          {c.tx_count} txns • Credits: ₹{formatINR(c.total_income)} • Debits: ₹
                          {formatINR(c.total_expense)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleCategoryStatus(c)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                            isCatActive
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700"
                              : "bg-slate-200 hover:bg-slate-300 text-black border-slate-300"
                          }`}
                          title={isCatActive ? "Set Inactive (hide from category list)" : "Set Active"}
                        >
                          {isCatActive ? "Active" : "Inactive"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditCategory(c)}
                          className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50"
                          title="Edit Category"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMasterCategory(c)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title={c.tx_count > 0 ? "Mark Inactive (used in transactions)" : "Delete Category"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSaveMasterCategory}
                  className="lg:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-slate-900">
                      {editingCategory
                        ? `Edit Category: ${editingCategory.category_name}`
                        : "Add New Category"}
                    </h4>
                    {editingCategory && (
                      <button
                        type="button"
                        onClick={resetCategoryForm}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        + Add New
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={cmName}
                      onChange={(e) => setCmName(e.target.value)}
                      placeholder="e.g. Cloud Infrastructure, GST Payout"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Default Type</label>
                    <select
                      value={cmDefaultType}
                      onChange={(e) => setCmDefaultType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    >
                      <option value="both">Both (Income & Expense)</option>
                      <option value="income">Income / Credit</option>
                      <option value="expense">Expense / Debit</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      value={cmDescription}
                      onChange={(e) => setCmDescription(e.target.value)}
                      placeholder="Short note"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    />
                  </div>

                  {editingCategory && (
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cmSyncTransactions}
                        onChange={(e) => setCmSyncTransactions(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                      <span>Update historical ledger transactions if renamed</span>
                    </label>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={savingMaster}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-black text-xs font-bold flex items-center gap-1.5"
                    >
                      {savingMaster && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{editingCategory ? "Update Category" : "Add Category"}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL 4: STATEMENT PDF & SEND TO MAIL ==================== */}
      {pdfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/55 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xl text-slate-900 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Bank Ledger Statement — Download PDF or Send to Mail
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Filter by <strong>From Date</strong>, <strong>To Date</strong>, <strong>Party Name</strong>, or <strong>Payment Mode</strong>, then download as PDF or email directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Controls */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">Quick Date Presets:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "this_month", label: "This Month" },
                    { id: "last_month", label: "Last Month" },
                    { id: "last_30", label: "Last 30 Days" },
                    { id: "all", label: "All Dates" },
                  ].map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => applyPdfPreset(pr.id as any)}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200 text-[11px] font-semibold text-slate-700"
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={pdfFromDate}
                    onChange={(e) => setPdfFromDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={pdfToDate}
                    onChange={(e) => setPdfToDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                    Party Name
                  </label>
                  <select
                    value={pdfPartyName}
                    onChange={(e) => setPdfPartyName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  >
                    <option value="ALL">All Parties</option>
                    {allPartyNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 uppercase">
                    Payment Mode / Bank
                  </label>
                  <select
                    value={pdfPaymentMode}
                    onChange={(e) => setPdfPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  >
                    <option value="ALL">All Payment Modes</option>
                    {paymentModeOptions.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pdfPartyName === "ALL" && (
                  <input
                    type="text"
                    value={pdfPartyQuery}
                    onChange={(e) => setPdfPartyQuery(e.target.value)}
                    placeholder="Or search partial Party Name..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                )}
                <select
                  value={pdfCategory}
                  onChange={(e) => setPdfCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                >
                  <option value="ALL">All Categories</option>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-xs text-slate-600 font-medium">
                  <strong>{pdfStatementRows.length}</strong> entries matched
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEmailPanelOpen((v) => !v)}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{emailPanelOpen ? "Hide Email Form" : "Send Statement to Mail"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadStatementPdf}
                    disabled={downloadingPdf || pdfStatementRows.length === 0}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-black text-xs font-bold flex items-center gap-1.5 shadow-md"
                  >
                    {downloadingPdf ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Email Statement Form */}
            {emailPanelOpen && (
              <form
                onSubmit={handleSendStatementEmail}
                className="p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-sky-950 flex items-center gap-1.5">
                    <Send className="w-4 h-4 text-sky-600" />
                    <span>Email Bank Ledger Statement (SMTP)</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEmailPanelOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      To Email(s) * (comma separated)
                    </label>
                    <input
                      type="text"
                      required
                      value={emailTo}
                      onChange={(e) => setEmailTo(e.target.value)}
                      placeholder="client@example.com, dev@xpertwebsolution.com"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      CC Email(s) (optional)
                    </label>
                    <input
                      type="text"
                      value={emailCc}
                      onChange={(e) => setEmailCc(e.target.value)}
                      placeholder="accounts@xpertwebsolution.com"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Subject (leave blank for auto-generated statement subject)
                  </label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Account & Bank Passbook Statement..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Cover Message (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={emailMessage}
                    onChange={(e) => setEmailMessage(e.target.value)}
                    placeholder="Please find below the account ledger statement for your reference..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={sendingEmail || pdfStatementRows.length === 0}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-black text-xs font-bold flex items-center gap-2 shadow-sm"
                  >
                    {sendingEmail ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>Send Statement to Email ({pdfStatementRows.length} entries)</span>
                  </button>
                </div>
              </form>
            )}

            {/* Printable A4 White Bank Passbook Statement */}
            <div className="border border-slate-300 rounded-2xl overflow-hidden bg-white">
              <div
                id="ledger-pdf-statement"
                className="p-6 sm:p-8 bg-white text-slate-900 space-y-5"
                style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-slate-900">
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                      {COMPANY_INFO.name}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {COMPANY_INFO.email} • {COMPANY_INFO.contactNumberDisplay}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      https://www.xpertwebsolution.com
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                      Account & Bank Passbook Statement
                    </div>
                    <div className="text-xs text-slate-700 mt-1">
                      <strong>Party:</strong>{" "}
                      {pdfPartyName !== "ALL"
                        ? pdfPartyName
                        : pdfPartyQuery.trim()
                        ? `Matching "${pdfPartyQuery.trim()}"`
                        : "All Parties"}
                    </div>
                    <div className="text-xs text-slate-700 mt-0.5">
                      <strong>Mode / Account:</strong>{" "}
                      {pdfPaymentMode !== "ALL" ? pdfPaymentMode : "All Payment Modes"}
                    </div>
                    <div className="text-xs text-slate-700 mt-0.5">
                      <strong>Period:</strong>{" "}
                      {pdfFromDate ? formatDateMMDDYYYY(pdfFromDate) : "Beginning"} to{" "}
                      {pdfToDate ? formatDateMMDDYYYY(pdfToDate) : "Today"}
                    </div>
                  </div>
                </div>

                {/* Statement 4-Box Bank KPI Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Opening Balance
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      ₹{formatINR(pdfOpeningBalance)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Total Credits (+)
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-emerald-700 mt-0.5 tabular-nums">
                      ₹{formatINR(pdfTotals.income)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Total Debits (-)
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-rose-700 mt-0.5 tabular-nums">
                      ₹{formatINR(pdfTotals.expense)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-indigo-50/50">
                    <div className="text-[10px] font-bold uppercase text-indigo-700">
                      Closing Balance
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      ₹{formatINR(pdfTotals.closing)}
                    </div>
                  </div>
                </div>

                {/* Statement Passbook Table */}
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-300 bg-slate-100 text-slate-800 font-bold">
                      <th className="py-2 px-2">Date</th>
                      <th className="py-2 px-2">Particulars</th>
                      <th className="py-2 px-2">Category & Mode</th>
                      <th className="py-2 px-2 text-right">Debit (Dr)</th>
                      <th className="py-2 px-2 text-right">Credit (Cr)</th>
                      <th className="py-2 px-2 text-right">Balance (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {pdfStatementRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-500">
                          No entries match the selected filters.
                        </td>
                      </tr>
                    ) : (
                      pdfStatementRows.map((row) => (
                        <tr key={`pdf-${row.id}`}>
                          <td className="py-2 px-2 font-mono whitespace-nowrap">
                            {formatDateMMDDYYYY(row.transaction_date)}
                          </td>
                          <td className="py-2 px-2 font-semibold text-slate-900">
                            <div>{row.party_name || "—"}</div>
                            {row.project_name && (
                              <div className="text-[10px] text-indigo-700 font-normal">
                                Project: {row.project_name}
                              </div>
                            )}
                            {row.description && (
                              <div className="text-[10px] text-slate-500 font-normal">
                                {row.description}
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-2">
                            <div className="font-semibold text-slate-800">{row.category}</div>
                            <div className="text-[10px] text-slate-600">
                              {row.payment_mode}
                              {row.reference_no ? ` • ${row.reference_no}` : ""}
                            </div>
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                            {row.type === "expense" ? `₹${formatINR(row.amount)}` : "—"}
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                            {row.type === "income" ? `₹${formatINR(row.amount)}` : "—"}
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-extrabold text-slate-900 whitespace-nowrap">
                            ₹{formatINR(row.runningBalance)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Generated on {new Date().toLocaleString("en-IN")}</span>
                  <span>Xpert Web Solution • Verified Bank & Ledger Statement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
