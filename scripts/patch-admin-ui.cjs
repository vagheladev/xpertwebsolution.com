const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Tasks Tab Table Updates
const taskTableHeadTarget = `<tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Task Title</th>
                        <th className="pb-3">Assigned To</th>
                        <th className="pb-3">Priority</th>
                        <th className="pb-3">Due Date</th>
                        <th className="pb-3">Status</th>
                      </tr>`;

const taskTableHeadUpdate = `<tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Task Title</th>
                        <th className="pb-3">Assigned To</th>
                        <th className="pb-3">Priority</th>
                        <th className="pb-3">Due Date</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>`;
content = content.replace(taskTableHeadTarget, taskTableHeadUpdate);

const taskRowTarget = `<td className="py-3.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 capitalize">
                              {t.status.replace("_", " ")}
                            </span>
                          </td>
                        </tr>`;

const taskRowUpdate = `<td className="py-3.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 capitalize">
                              {t.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3.5 text-right space-x-2">
                            <button
                              onClick={() => handleOpenEditTask(t)}
                              className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-xs font-semibold transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTask(t.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold transition-colors"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>`;
content = content.replace(taskRowTarget, taskRowUpdate);

// 2. Wishes Tab: Add Scheduled Wishes Table right below the Stored User & Employee Profile Dates table
const wishesTabTarget = `                            <button
                              onClick={() => handleInstantWish(u, "anniversary")}
                              className="px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white text-[11px] font-semibold"
                            >
                              🎉 Anniversary Wish
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}`;

const wishesTabUpdate = `                            <button
                              onClick={() => handleInstantWish(u, "anniversary")}
                              className="px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white text-[11px] font-semibold"
                            >
                              🎉 Anniversary Wish
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Scheduled Wishes & Events Registry with Edit & Delete */}
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Scheduled Wishes & Celebrations</h3>
                    <p className="text-xs text-slate-400">
                      Scheduled automated email greetings with custom messages.
                    </p>
                  </div>
                  <button
                    onClick={() => setWishModal(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold"
                  >
                    + Schedule New Wish
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Recipient</th>
                        <th className="pb-3">Email Address</th>
                        <th className="pb-3">Event Type</th>
                        <th className="pb-3">Event Date</th>
                        <th className="pb-3">Send Timing</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {scheduledWishes.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-slate-500">
                            No scheduled wishes found. Click "+ Schedule New Wish" to set up greetings.
                          </td>
                        </tr>
                      ) : (
                        scheduledWishes.map((w) => (
                          <tr key={w.id} className="hover:bg-slate-800/30">
                            <td className="py-3 font-bold text-white">{w.recipient_name}</td>
                            <td className="py-3 font-mono text-slate-400">{w.recipient_email}</td>
                            <td className="py-3 capitalize">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-pink-500/20 text-pink-300">
                                {w.event_type}
                              </span>
                            </td>
                            <td className="py-3 font-mono text-pink-400">
                              {w.event_date ? new Date(w.event_date).toLocaleDateString() : "—"}
                            </td>
                            <td className="py-3 text-slate-300 capitalize text-[11px]">
                              {w.send_timing === "one_day_before_7am" ? "1 Day Before (7 AM)" : "Same Day (7 AM)"}
                            </td>
                            <td className="py-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 capitalize">
                                {w.status || "scheduled"}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-2">
                              <button
                                onClick={() => handleOpenEditWish(w)}
                                className="px-2.5 py-1 rounded-lg bg-pink-600/20 hover:bg-pink-600 text-pink-300 hover:text-white text-xs font-semibold transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteWish(w.id)}
                                className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold transition-colors"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}`;
content = content.replace(wishesTabTarget, wishesTabUpdate);

// 3. Expenses Tab: Total Calculations Fallback, Rename Heading, and Edit Button
const expenseStatsTarget = `<div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Total Credits (Income)</span>
                  <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">
                    ₹{stats ? stats.totalIncome.toLocaleString() : 0}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Total Debits (Expenses)</span>
                  <div className="text-2xl font-bold text-rose-400 font-mono mt-1">
                    ₹{stats ? stats.totalExpenses.toLocaleString() : 0}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs text-slate-400">Net Balance</span>
                  <div className="text-2xl font-bold text-white font-mono mt-1">
                    ₹{stats ? stats.netBalance.toLocaleString() : 0}
                  </div>
                </div>
              </div>`;

const expenseStatsUpdate = `(() => {
                const totalCredits = (stats && stats.totalIncome > 0) ? stats.totalIncome : expenses.filter((e) => e.type === "income").reduce((s, e) => s + Number(e.amount || 0), 0);
                const totalDebits = (stats && stats.totalExpenses > 0) ? stats.totalExpenses : expenses.filter((e) => e.type === "expense").reduce((s, e) => s + Number(e.amount || 0), 0);
                const netBal = totalCredits - totalDebits;
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                      <span className="text-xs text-slate-400">Total Credits (Income)</span>
                      <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">
                        ₹{totalCredits.toLocaleString()}
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                      <span className="text-xs text-slate-400">Total Debits (Expenses)</span>
                      <div className="text-2xl font-bold text-rose-400 font-mono mt-1">
                        ₹{totalDebits.toLocaleString()}
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
                      <span className="text-xs text-slate-400">Net Balance</span>
                      <div className="text-2xl font-bold text-white font-mono mt-1">
                        ₹{netBal.toLocaleString()}
                      </div>
                    </div>
                  </div>
                );
              })()`;
content = content.replace(expenseStatsTarget, expenseStatsUpdate);

// Edit button in expenses table
const expenseRowBtnTarget = `<td className="py-3 text-right">
                            <button
                              onClick={() => handleDeleteRecord("expenses_income", entry.id)}
                              className="text-rose-400 hover:text-rose-300 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>`;

const expenseRowBtnUpdate = `<td className="py-3 text-right space-x-1">
                            <button
                              onClick={() => handleOpenEditExpense(entry)}
                              className="text-blue-400 hover:text-blue-300 p-1"
                              title="Edit Ledger Transaction"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRecord("expenses_income", entry.id)}
                              className="text-rose-400 hover:text-rose-300 p-1"
                              title="Delete Transaction"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>`;
content = content.replace(expenseRowBtnTarget, expenseRowBtnUpdate);

// Rename "Record Bank Ledger Transaction" to "Add/Update Ledger Transaction"
content = content.replace(/<h3 className="text-xl font-bold text-white mb-4">Record Bank Ledger Transaction<\/h3>/g,
  `<h3 className="text-xl font-bold text-white mb-4">Add/Update Ledger Transaction</h3>`);

// 4. Users Tab: Add New User button, Status toggle column, Edit User and Delete User buttons
const usersHeaderTarget = `<div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Users, Roles & Permission Control</h3>
                  <p className="text-xs text-slate-400">
                    Grant or revoke view, update, delete permissions for other users and employees.
                  </p>
                </div>
              </div>`;

const usersHeaderUpdate = `<div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Users, Roles & Permission Control</h3>
                  <p className="text-xs text-slate-400">
                    Grant or revoke view, update, delete permissions, toggle active status, or onboard new employees.
                  </p>
                </div>
                <button
                  onClick={() => setNewUserModal(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New User</span>
                </button>
              </div>`;
content = content.replace(usersHeaderTarget, usersHeaderUpdate);

const usersTableHeadTarget = `<tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Email Address</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Permissions Matrix</th>
                        <th className="pb-3 text-right">Configure</th>
                      </tr>`;

const usersTableHeadUpdate = `<tr className="border-b border-slate-800 text-slate-400 font-mono">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Email Address</th>
                        <th className="pb-3">Mobile</th>
                        <th className="pb-3">Role</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Permissions Matrix</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>`;
content = content.replace(usersTableHeadTarget, usersTableHeadUpdate);

const userRowTarget = `<td className="py-3 text-slate-400 font-mono">{u.email}</td>
                            <td className="py-3">
                              <span
                                className={\`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold \${
                                  u.role === "admin"
                                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                    : u.role === "employee"
                                    ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                    : "bg-slate-800 text-slate-300"
                                }\`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex items-center gap-1.5 text-[10px] font-mono">
                                <span className={parsed.can_view ? "text-emerald-400" : "text-slate-600"}>VIEW</span>
                                <span>•</span>
                                <span className={parsed.can_create ? "text-emerald-400" : "text-slate-600"}>CREATE</span>
                                <span>•</span>
                                <span className={parsed.can_update ? "text-emerald-400" : "text-slate-600"}>UPDATE</span>
                                <span>•</span>
                                <span className={parsed.can_delete ? "text-rose-400" : "text-slate-600"}>DELETE</span>
                              </div>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => {
                                  setPermModalUser(u);
                                  setPermRole(u.role || "employee");
                                  setPermCanView(parsed.can_view ?? true);
                                  setPermCanCreate(parsed.can_create ?? true);
                                  setPermCanUpdate(parsed.can_update ?? true);
                                  setPermCanDelete(parsed.can_delete ?? false);
                                }}
                                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                              >
                                Edit Rights
                              </button>
                            </td>`;

const userRowUpdate = `<td className="py-3 text-slate-400 font-mono">{u.email}</td>
                            <td className="py-3 text-slate-300 font-mono">{u.mobile || "—"}</td>
                            <td className="py-3">
                              <span
                                className={\`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold \${
                                  u.role === "admin"
                                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                    : u.role === "employee"
                                    ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                    : "bg-slate-800 text-slate-300"
                                }\`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3">
                              <button
                                onClick={() => handleToggleUserStatus(u.id)}
                                className={\`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors \${
                                  u.status !== "inactive"
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                                    : "bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20"
                                }\`}
                                title={u.status !== "inactive" ? "Active user (Click to Deactivate)" : "Inactive user (Click to Activate)"}
                              >
                                {u.status !== "inactive" ? "Active" : "Inactive"}
                              </button>
                            </td>
                            <td className="py-3">
                              <div className="flex items-center gap-1.5 text-[10px] font-mono">
                                <span className={parsed.can_view ? "text-emerald-400" : "text-slate-600"}>VIEW</span>
                                <span>•</span>
                                <span className={parsed.can_create ? "text-emerald-400" : "text-slate-600"}>CREATE</span>
                                <span>•</span>
                                <span className={parsed.can_update ? "text-emerald-400" : "text-slate-600"}>UPDATE</span>
                                <span>•</span>
                                <span className={parsed.can_delete ? "text-rose-400" : "text-slate-600"}>DELETE</span>
                              </div>
                            </td>
                            <td className="py-3 text-right space-x-1.5">
                              <button
                                onClick={() => handleOpenEditUser(u)}
                                className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-xs font-semibold transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  setPermModalUser(u);
                                  setPermRole(u.role || "employee");
                                  setPermCanView(parsed.can_view ?? true);
                                  setPermCanCreate(parsed.can_create ?? true);
                                  setPermCanUpdate(parsed.can_update ?? true);
                                  setPermCanDelete(parsed.can_delete ?? false);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
                              >
                                Rights
                              </button>
                              {u.id !== 1 && (
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold transition-colors"
                                  title="Delete user"
                                >
                                  Delete
                                </button>
                              )}
                            </td>`;
content = content.replace(userRowTarget, userRowUpdate);

// 5. Vacancies Modal: Designation Dropdown
const vacDesigTarget = `<div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Official Team Designation</label>
                <input
                  type="text"
                  value={candidateDesignation}
                  onChange={(e) => setCandidateDesignation(e.target.value)}
                  placeholder="e.g. Lead Full Stack Engineer"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>`;

const vacDesigUpdate = `<div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Official Team Designation / Job Opening</label>
                <select
                  value={candidateDesignation}
                  onChange={(e) => setCandidateDesignation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white mb-2"
                >
                  <option value="">-- Select from Active Job Openings --</option>
                  {vacancies.map((v) => (
                    <option key={v.id} value={v.title}>
                      {v.title} ({v.department || "Engineering"})
                    </option>
                  ))}
                  <option value="Senior Full-Stack Engineer">Senior Full-Stack Engineer</option>
                  <option value="Lead Mobile App Developer">Lead Mobile App Developer</option>
                  <option value="AI & Machine Learning Engineer">AI & Machine Learning Engineer</option>
                  <option value="DevOps & Cloud Architect">DevOps & Cloud Architect</option>
                </select>
                <input
                  type="text"
                  value={candidateDesignation}
                  onChange={(e) => setCandidateDesignation(e.target.value)}
                  placeholder="Or enter custom designation"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>`;
content = content.replace(vacDesigTarget, vacDesigUpdate);

// 6. Settings Section 5: Add BCC Email Address Input
const bccInputTarget = `<div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Inquiry & Notification Recipient Email
                    </label>
                    <input
                      type="email"
                      value={inquiryRecipientEmail}
                      onChange={(e) => setInquiryRecipientEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Receives all customer contact inquiries, job applications, hosting orders, and system audit alerts.
                    </p>
                  </div>`;

const bccInputUpdate = `<div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Inquiry & Notification Recipient Email
                    </label>
                    <input
                      type="email"
                      value={inquiryRecipientEmail}
                      onChange={(e) => setInquiryRecipientEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Receives all customer contact inquiries, job applications, hosting orders, and system audit alerts.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      BCC Email Address (Sends Copy of Every Outbound Email)
                    </label>
                    <input
                      type="email"
                      value={bccEmail}
                      onChange={(e) => setBccEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      placeholder="e.g. vagheladevr@gmail.com"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      All system notifications, task updates, OTP codes, client quotes, and audit logs send a blind carbon copy to this email address.
                    </p>
                  </div>`;
content = content.replace(bccInputTarget, bccInputUpdate);

// 7. Modals: Edit Task, Edit Wish, Edit Expense, Add User, Edit User
// Append these before the final closing `</div>` of the component
const modalsBlock = `
      {/* Modal: Edit Task */}
      {editTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setEditTaskModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Edit Project Task</h3>
            <form onSubmit={handleUpdateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Project *</label>
                <select
                  required
                  value={editTaskProjectId}
                  onChange={(e) => setEditTaskProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  <option value="">-- Select Project --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={editTaskTitle}
                  onChange={(e) => setEditTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Assign To (Active Members)</label>
                <select
                  value={editTaskAssignedTo}
                  onChange={(e) => setEditTaskAssignedTo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  <option value="">-- Unassigned --</option>
                  {usersList.filter((u) => u.status !== "inactive").map((u) => (
                    <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
                  <select
                    value={editTaskPriority}
                    onChange={(e) => setEditTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={editTaskStatus}
                    onChange={(e) => setEditTaskStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Under Review</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
                <input
                  type="date"
                  value={editTaskDueDate}
                  onChange={(e) => setEditTaskDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={editTaskDesc}
                  onChange={(e) => setEditTaskDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTaskModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  Save Changes & Send Notification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Wish */}
      {editWishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setEditWishModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Edit Scheduled Celebration Wish</h3>
            <form onSubmit={handleUpdateWish} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Recipient Name *</label>
                <input
                  type="text"
                  required
                  value={editWishRecipientName}
                  onChange={(e) => setEditWishRecipientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Recipient Email *</label>
                <input
                  type="email"
                  required
                  value={editWishRecipientEmail}
                  onChange={(e) => setEditWishRecipientEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Type *</label>
                  <select
                    value={editWishEventType}
                    onChange={(e) => setEditWishEventType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="birthday">Birthday</option>
                    <option value="anniversary">Anniversary</option>
                    <option value="festival">Festival / Milestone</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={editWishEventDate}
                    onChange={(e) => setEditWishEventDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                  </input>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Dispatch Timing</label>
                <select
                  value={editWishSendTiming}
                  onChange={(e) => setEditWishSendTiming(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                >
                  <option value="same_day_7am">Same Day at 7:00 AM</option>
                  <option value="one_day_before_7am">1 Day Prior Reminder at 7:00 AM</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Personalized Custom Message</label>
                <textarea
                  rows={3}
                  value={editWishCustomMessage}
                  onChange={(e) => setEditWishCustomMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditWishModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold"
                >
                  Save Greeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Ledger Expense / Income */}
      {editExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setEditExpenseModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Edit Ledger Transaction</h3>
            <form onSubmit={handleUpdateExpense} className="space-y-4">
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
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={editExpDate}
                    onChange={(e) => setEditExpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={editExpCategory}
                    onChange={(e) => setEditExpCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editExpAmount}
                    onChange={(e) => setEditExpAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Mode</label>
                  <select
                    value={editExpPaymentMode}
                    onChange={(e) => setEditExpPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                    <option value="UPI">UPI</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Party / Client Name</label>
                  <input
                    type="text"
                    value={editExpParty}
                    onChange={(e) => setEditExpParty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reference No / Txn ID</label>
                <input
                  type="text"
                  value={editExpRef}
                  onChange={(e) => setEditExpRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={editExpDesc}
                  onChange={(e) => setEditExpDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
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
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  Update Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New User */}
      {newUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setNewUserModal(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">+ Add New User Account</h3>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile</label>
                  <input
                    type="text"
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    placeholder="+91..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Role *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="employee">Employee / Engineer</option>
                    <option value="admin">Administrator</option>
                    <option value="user">Client User</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="active">Active (Can Login & Assign)</option>
                    <option value="inactive">Inactive (Blocked)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Birthdate</label>
                  <input
                    type="date"
                    value={newBirthdate}
                    onChange={(e) => setNewBirthdate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Anniversary</label>
                  <input
                    type="date"
                    value={newAnniversary}
                    onChange={(e) => setNewAnniversary(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewUserModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit User */}
      {editUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#090E1D] border border-slate-700 p-6 shadow-2xl relative">
            <button onClick={() => setEditUserModal(null)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">Edit User Account</h3>
            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={editUserFirstName}
                    onChange={(e) => setEditUserFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editUserLastName}
                    onChange={(e) => setEditUserLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={editUserEmail}
                  onChange={(e) => setEditUserEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile</label>
                  <input
                    type="text"
                    value={editUserMobile}
                    onChange={(e) => setEditUserMobile(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">New Password (Optional)</label>
                  <input
                    type="password"
                    value={editUserPassword}
                    onChange={(e) => setEditUserPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    placeholder="Leave blank to keep current"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Role *</label>
                  <select
                    value={editUserRole}
                    onChange={(e) => setEditUserRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="employee">Employee / Engineer</option>
                    <option value="admin">Administrator</option>
                    <option value="user">Client User</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={editUserStatus}
                    onChange={(e) => setEditUserStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="active">Active (Can Login & Assign)</option>
                    <option value="inactive">Inactive (Blocked)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Birthdate</label>
                  <input
                    type="date"
                    value={editUserBirthdate}
                    onChange={(e) => setEditUserBirthdate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Anniversary</label>
                  <input
                    type="date"
                    value={editUserAnniversary}
                    onChange={(e) => setEditUserAnniversary(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditUserModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
`;

// Insert modals right before the closing tag of the main container
const closingTagRegex = /<\/div>\s*<\/div>\s*\);\s*}\s*$/;
if (closingTagRegex.test(content)) {
  content = content.replace(closingTagRegex, `${modalsBlock}</div></div>\n  );\n}\n`);
} else {
  // Try alternative end matching
  const lastIndex = content.lastIndexOf("</div>\n    </div>\n  );\n}");
  if (lastIndex !== -1) {
    content = content.slice(0, lastIndex) + modalsBlock + content.slice(lastIndex);
  } else {
    const lastIndex2 = content.lastIndexOf("</div>\r\n    </div>\r\n  );\r\n}");
    if (lastIndex2 !== -1) {
      content = content.slice(0, lastIndex2) + modalsBlock + content.slice(lastIndex2);
    }
  }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log("Successfully patched Admin UI components, tables, and modals!");
