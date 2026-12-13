const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx');
let c = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');

// 1. Add formatDateMMDDYYYY helper function if not present
if (!c.includes('function formatDateMMDDYYYY(')) {
  const helperCode = `// Helper: Format Date to mm-dd-yyyy
function formatDateMMDDYYYY(d: any): string {
  if (!d) return "—";
  if (typeof d === "string") {
    const match = d.match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
    if (match) return \`\${match[2]}-\${match[3]}-\${match[1]}\`;
    const matchMDY = d.match(/^(\\d{2})-(\\d{2})-(\\d{4})/);
    if (matchMDY) return d;
  }
  const date = new Date(d);
  if (isNaN(date.getTime())) return String(d);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = date.getFullYear();
  return \`\${mm}-\${dd}-\${yyyy}\`;
}

`;
  // Insert before the Admin component definition
  c = c.replace('export default function AdminDashboardPage() {', helperCode + 'export default function AdminDashboardPage() {');
  console.log('Inserted formatDateMMDDYYYY helper before AdminDashboardPage!');
}

// 2. Update CSV export to use formatDateMMDDYYYY
const oldCsvHeaders = `const headers = ["ID", "Date", "Type", "Category", "Amount (INR)", "Payment Mode", "Party", "Reference", "Description"];`;
const newCsvHeaders = `const headers = ["ID", "Date (MM-DD-YYYY)", "Type", "Category", "Amount (INR)", "Payment Mode", "Party", "Reference", "Description"];`;
if (c.includes(oldCsvHeaders)) {
  c = c.replace(oldCsvHeaders, newCsvHeaders);
  console.log('Updated CSV headers with MM-DD-YYYY!');
}

const oldCsvRowDate = `      e.id,
      e.transaction_date,`;
const newCsvRowDate = `      e.id,
      formatDateMMDDYYYY(e.transaction_date),`;
if (c.includes(oldCsvRowDate)) {
  c = c.replace(oldCsvRowDate, newCsvRowDate);
  console.log('Updated CSV row date to formatDateMMDDYYYY!');
}

// 3. Update Bank Ledger Table column header & row cell
const oldTableDateHeader = `<th className="pb-3">Date</th>`;
const newTableDateHeader = `<th className="pb-3">Date (MM-DD-YYYY)</th>`;
if (c.includes(oldTableDateHeader)) {
  c = c.replace(oldTableDateHeader, newTableDateHeader);
  console.log('Updated Table header to Date (MM-DD-YYYY)!');
}

const oldTableCell = `<td className="py-3 font-mono text-slate-400">
                            {new Date(entry.transaction_date).toLocaleDateString()}
                          </td>`;
const newTableCell = `<td className="py-3 font-mono text-slate-300 font-semibold">
                            {formatDateMMDDYYYY(entry.transaction_date)}
                          </td>`;
if (c.includes(oldTableCell)) {
  c = c.replace(oldTableCell, newTableCell);
  console.log('Updated Table cell to formatDateMMDDYYYY!');
}

// Also add Edit button in Action column if not present
const oldActionCol = `<td className="py-3 text-right">
                            <button
                              onClick={() => handleDeleteRecord("expenses_income", entry.id)}
                              className="text-rose-400 hover:text-rose-300 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>`;

const newActionCol = `<td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditExpense(entry)}
                                className="text-sky-400 hover:text-sky-300 p-1.5 rounded-lg hover:bg-sky-500/10 transition-colors"
                                title="Edit Ledger Transaction"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteRecord("expenses_income", entry.id)}
                                className="text-rose-400 hover:text-rose-300 p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                                title="Delete Ledger Transaction"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>`;

if (c.includes(oldActionCol)) {
  c = c.replace(oldActionCol, newActionCol);
  console.log('Added Edit and Delete buttons to Table!');
}

// 4. In Add Expense Modal, add Date input field
const oldModalFormStart = `<form onSubmit={handleAddExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">`;

const newModalFormStart = `<form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Transaction Date <span className="text-[10px] text-emerald-400 font-mono">(MM-DD-YYYY)</span> *
                </label>
                <input
                  type="date"
                  required
                  value={transDate}
                  onChange={(e) => setTransDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
                <div className="text-[10px] text-slate-400 mt-1 font-mono">
                  Selected Format: <span className="text-emerald-400 font-bold">{formatDateMMDDYYYY(transDate)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">`;

if (c.includes(oldModalFormStart)) {
  c = c.replace(oldModalFormStart, newModalFormStart);
  console.log('Added Date input field to Add Transaction modal!');
}

// 5. Add Edit Expense Modal if not present
if (!c.includes('Modal 8B: Edit Ledger Transaction')) {
  const modal8End = `      {/* Modal 9: Add Follow-up Note */}`;
  const editModalJSX = `      {/* Modal 8B: Edit Ledger Transaction */}
      {editExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setEditExpenseModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Edit Ledger Transaction</h3>

            <form onSubmit={handleUpdateExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Transaction Date <span className="text-[10px] text-sky-400 font-mono">(MM-DD-YYYY)</span> *
                </label>
                <input
                  type="date"
                  required
                  value={editExpDate}
                  onChange={(e) => setEditExpDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                />
                <div className="text-[10px] text-slate-400 mt-1 font-mono">
                  Selected Format: <span className="text-sky-400 font-bold">{formatDateMMDDYYYY(editExpDate)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Type *</label>
                  <select
                    value={editExpType}
                    onChange={(e) => setEditExpType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="income">Credit / Income</option>
                    <option value="expense">Debit / Expense</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (INR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editExpAmount}
                    onChange={(e) => setEditExpAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={editExpCategory}
                    onChange={(e) => setEditExpCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="Client Payment">Client Payment</option>
                    <option value="Server Hosting">Server Hosting</option>
                    <option value="Salary">Salary</option>
                    <option value="Office Rent">Office Rent</option>
                    <option value="Software License">Software License</option>
                    <option value="Miscellaneous">Miscellaneous</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Mode</label>
                  <select
                    value={editExpPaymentMode}
                    onChange={(e) => setEditExpPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Party Name</label>
                <input
                  type="text"
                  value={editExpParty}
                  onChange={(e) => setEditExpParty(e.target.value)}
                  placeholder="Client or Vendor name"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reference / UTR Number</label>
                <input
                  type="text"
                  value={editExpRef}
                  onChange={(e) => setEditExpRef(e.target.value)}
                  placeholder="e.g. UTR-881923"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditExpenseModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-600/20"
                >
                  Update Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      `;
  c = c.replace(modal8End, editModalJSX + modal8End);
  console.log('Added Edit Ledger Transaction Modal 8B!');
}

fs.writeFileSync(filePath, c, 'utf8');
console.log('Successfully saved updated admin/page.tsx with MM-DD-YYYY date formatting!');
