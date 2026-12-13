const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Fix early return (move down to before component return)
const earlyReturnRegex = /const \[actionMessage, setActionMessage\] = useState<string \| null>\(null\);[\s\S]*?\/\/ Data states from DB/;
const earlyReturnBlock = `  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Data states from DB`;

if (!earlyReturnRegex.test(content)) {
  console.error("Could not find early return block!");
  process.exit(1);
}
content = content.replace(earlyReturnRegex, earlyReturnBlock);

// 2. Add isMounted effect
const fetchSettingsRegex = /const fetchSettingsAndNotifs = async \(\) => {/;
const mountedEffect = `  useEffect(() => {
    setIsMounted(true);
  }, []);

  const fetchSettingsAndNotifs = async () => {`;
content = content.replace(fetchSettingsRegex, mountedEffect);

// 3. Add states for BCC email, admin mobile default, tasks, wishes, users, expenses
const adminMobileDefaultRegex = /const \[editAdminMobile, setEditAdminMobile\] = useState\("\+91 94294 65636"\);/;
if (adminMobileDefaultRegex.test(content)) {
  content = content.replace(adminMobileDefaultRegex, `const [editAdminMobile, setEditAdminMobile] = useState("+91 84888 99089");`);
}

const bccStateRegex = /const \[inquiryRecipientEmail, setInquiryRecipientEmail\] = useState\("vagheladevr@gmail\.com"\);/;
const bccStateAdd = `const [inquiryRecipientEmail, setInquiryRecipientEmail] = useState("vagheladevr@gmail.com");
  const [bccEmail, setBccEmail] = useState("vagheladevr@gmail.com");`;
content = content.replace(bccStateRegex, bccStateAdd);

// Task Edit states
const taskEditStateTarget = /const \[taskDueDate, setTaskDueDate\] = useState\(""\);/;
const taskEditStates = `const [taskDueDate, setTaskDueDate] = useState("");

  // Edit Task State
  const [editTaskModal, setEditTaskModal] = useState<any | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskProjectId, setEditTaskProjectId] = useState<number | string>("");
  const [editTaskAssignedTo, setEditTaskAssignedTo] = useState<number | string>("");
  const [editTaskPriority, setEditTaskPriority] = useState("medium");
  const [editTaskStatus, setEditTaskStatus] = useState("todo");
  const [editTaskDueDate, setEditTaskDueDate] = useState("");
  const [editTaskDesc, setEditTaskDesc] = useState("");`;
content = content.replace(taskEditStateTarget, taskEditStates);

// Wishes states & Edit Wish State
const wishStatesTarget = /const \[wishMessage, setWishMessage\] = useState\(""\);/;
const wishStates = `const [wishMessage, setWishMessage] = useState("");

  // Scheduled Wishes List & Edit Wish State
  const [scheduledWishes, setScheduledWishes] = useState<any[]>([]);
  const [editWishModal, setEditWishModal] = useState<any | null>(null);
  const [editWishRecipientName, setEditWishRecipientName] = useState("");
  const [editWishRecipientEmail, setEditWishRecipientEmail] = useState("");
  const [editWishEventType, setEditWishEventType] = useState<"birthday" | "anniversary" | "festival">("birthday");
  const [editWishEventDate, setEditWishEventDate] = useState("");
  const [editWishSendTiming, setEditWishSendTiming] = useState<"same_day_7am" | "one_day_before_7am">("same_day_7am");
  const [editWishCustomMessage, setEditWishCustomMessage] = useState("");`;
content = content.replace(wishStatesTarget, wishStates);

// User Management CRUD states
const userCrudTarget = /const \[promoModal, setPromoModal\] = useState\(false\);/;
const userCrudStates = `// User Management CRUD State
  const [newUserModal, setNewUserModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newMobile, setNewMobile] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("employee");
  const [newStatus, setNewStatus] = useState("active");
  const [newBirthdate, setNewBirthdate] = useState("");
  const [newAnniversary, setNewAnniversary] = useState("");

  const [editUserModal, setEditUserModal] = useState<any | null>(null);
  const [editUserFirstName, setEditUserFirstName] = useState("");
  const [editUserLastName, setEditUserLastName] = useState("");
  const [editUserEmail, setEditUserEmail] = useState("");
  const [editUserMobile, setEditUserMobile] = useState("");
  const [editUserPassword, setEditUserPassword] = useState("");
  const [editUserRole, setEditUserRole] = useState("employee");
  const [editUserStatus, setEditUserStatus] = useState("active");
  const [editUserBirthdate, setEditUserBirthdate] = useState("");
  const [editUserAnniversary, setEditUserAnniversary] = useState("");

  const [promoModal, setPromoModal] = useState(false);`;
content = content.replace(userCrudTarget, userCrudStates);

// Expense Edit states
const expenseEditTarget = /const \[transDesc, setTransDesc\] = useState\(""\);/;
const expenseEditStates = `const [transDesc, setTransDesc] = useState("");

  // Edit Expense State
  const [editExpenseModal, setEditExpenseModal] = useState<any | null>(null);
  const [editExpDate, setEditExpDate] = useState("");
  const [editExpType, setEditExpType] = useState<"income" | "expense">("income");
  const [editExpCategory, setEditExpCategory] = useState("");
  const [editExpAmount, setEditExpAmount] = useState("");
  const [editExpPaymentMode, setEditExpPaymentMode] = useState("Bank Transfer");
  const [editExpParty, setEditExpParty] = useState("");
  const [editExpRef, setEditExpRef] = useState("");
  const [editExpDesc, setEditExpDesc] = useState("");`;
content = content.replace(expenseEditTarget, expenseEditStates);

// 4. In fetchData, set scheduledWishes
const fetchWishesTarget = /if \(wishData\.users\) setWishesList\(wishData\.users\);/;
const fetchWishesUpdate = `if (wishData.users) setWishesList(wishData.users);
      if (wishData.scheduledEvents) setScheduledWishes(wishData.scheduledEvents);`;
content = content.replace(fetchWishesTarget, fetchWishesUpdate);

// 5. In fetchSettingsAndNotifs, read bcc_email and admin_mobile
const fetchSettingsTarget = /if \(d\.settings\.inquiry_recipient_email\) setInquiryRecipientEmail\(d\.settings\.inquiry_recipient_email\);/;
const fetchSettingsUpdate = `if (d.settings.inquiry_recipient_email) setInquiryRecipientEmail(d.settings.inquiry_recipient_email);
          if (d.settings.bcc_email) setBccEmail(d.settings.bcc_email);
          if (d.settings.admin_mobile) setEditAdminMobile(d.settings.admin_mobile);`;
content = content.replace(fetchSettingsTarget, fetchSettingsUpdate);

// 6. In handleSaveSmtpSettings, include bcc_email
const saveSmtpTarget = /inquiry_recipient_email: inquiryRecipientEmail,/;
const saveSmtpUpdate = `inquiry_recipient_email: inquiryRecipientEmail,
          bcc_email: bccEmail,`;
content = content.replace(saveSmtpTarget, saveSmtpUpdate);

// 7. Handlers for Task CRUD
const taskHandlerTarget = /const handleDailyUpdateSubmit = async \(e: React\.FormEvent\) => {/;
const taskHandlers = `const handleOpenEditTask = (t: any) => {
    setEditTaskModal(t);
    setEditTaskTitle(t.title || "");
    setEditTaskProjectId(t.project_id || "");
    setEditTaskAssignedTo(t.assigned_to || "");
    setEditTaskPriority(t.priority || "medium");
    setEditTaskStatus(t.status || "todo");
    setEditTaskDueDate(t.due_date ? t.due_date.slice(0, 10) : "");
    setEditTaskDesc(t.description || "");
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTaskModal) return;
    const assignedUser = usersList.find((u) => u.id === Number(editTaskAssignedTo));
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_task",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editTaskModal.id,
        project_id: editTaskProjectId,
        title: editTaskTitle,
        assigned_to: editTaskAssignedTo,
        assigned_name: assignedUser
          ? \`\${assignedUser.first_name} \${assignedUser.last_name}\`
          : editTaskModal.assigned_name || "Team Member",
        priority: editTaskPriority,
        status: editTaskStatus,
        due_date: editTaskDueDate,
        description: editTaskDesc,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message);
      setEditTaskModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update task");
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_task",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Task deleted successfully");
      fetchData();
    } else {
      alert(d.message || "Failed to delete task");
    }
  };

  const handleDailyUpdateSubmit = async (e: React.FormEvent) => {`;
content = content.replace(taskHandlerTarget, taskHandlers);

// 8. Handlers for Wishes CRUD
const wishHandlerTarget = /const handleInstantWish = async \(u: any, type: string\) => {/;
const wishHandlers = `const handleOpenEditWish = (w: any) => {
    setEditWishModal(w);
    setEditWishRecipientName(w.recipient_name || "");
    setEditWishRecipientEmail(w.recipient_email || "");
    setEditWishEventType(w.event_type || "birthday");
    setEditWishEventDate(
      w.event_date
        ? typeof w.event_date === "string"
          ? w.event_date.slice(0, 10)
          : new Date(w.event_date).toISOString().slice(0, 10)
        : ""
    );
    setEditWishSendTiming(w.send_timing || "same_day_7am");
    setEditWishCustomMessage(w.custom_message || "");
  };

  const handleUpdateWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editWishModal) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_wish",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editWishModal.id,
        recipient_name: editWishRecipientName,
        recipient_email: editWishRecipientEmail,
        event_type: editWishEventType,
        event_date: editWishEventDate,
        send_timing: editWishSendTiming,
        custom_message: editWishCustomMessage,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Celebration wish updated successfully");
      setEditWishModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update wish");
    }
  };

  const handleDeleteWish = async (id: number) => {
    if (!confirm("Are you sure you want to delete this scheduled wish?")) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_wish",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Wish deleted successfully");
      fetchData();
    } else {
      alert(d.message || "Failed to delete wish");
    }
  };

  const handleInstantWish = async (u: any, type: string) => {`;
content = content.replace(wishHandlerTarget, wishHandlers);

// 9. Handlers for Expenses CRUD
const expenseHandlerTarget = /const handleAddNote = async \(e: React\.FormEvent\) => {/;
const expenseHandlers = `const handleOpenEditExpense = (exp: any) => {
    setEditExpenseModal(exp);
    setEditExpDate(
      exp.transaction_date
        ? typeof exp.transaction_date === "string"
          ? exp.transaction_date.slice(0, 10)
          : new Date(exp.transaction_date).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setEditExpType(exp.type || "income");
    setEditExpCategory(exp.category || "");
    setEditExpAmount(String(exp.amount || ""));
    setEditExpPaymentMode(exp.payment_mode || "Bank Transfer");
    setEditExpParty(exp.party_name || "");
    setEditExpRef(exp.reference_no || "");
    setEditExpDesc(exp.description || "");
  };

  const handleUpdateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editExpenseModal) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_expense_income",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editExpenseModal.id,
        transaction_date: editExpDate,
        type: editExpType,
        category: editExpCategory,
        amount: editExpAmount,
        payment_mode: editExpPaymentMode,
        party_name: editExpParty,
        reference_no: editExpRef,
        description: editExpDesc,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "Ledger transaction updated successfully");
      setEditExpenseModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update ledger transaction");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {`;
content = content.replace(expenseHandlerTarget, expenseHandlers);

// 10. Handlers for Users CRUD
const userHandlerTarget = /const handleDeleteRecord = async \(table: string, recordId: number\) => {/;
const userHandlers = `const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName || !newEmail || !newPassword) {
      alert("First Name, Email, and Password are required.");
      return;
    }
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_user",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        firstName: newFirstName,
        lastName: newLastName,
        email: newEmail,
        mobile: newMobile,
        password: newPassword,
        role: newRole,
        status: newStatus,
        birthdate: newBirthdate,
        anniversary_date: newAnniversary,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User created successfully");
      setNewUserModal(false);
      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewMobile("");
      setNewPassword("");
      fetchData();
    } else {
      alert(d.message || "Failed to create user");
    }
  };

  const handleOpenEditUser = (u: any) => {
    setEditUserModal(u);
    setEditUserFirstName(u.first_name || "");
    setEditUserLastName(u.last_name || "");
    setEditUserEmail(u.email || "");
    setEditUserMobile(u.mobile || "");
    setEditUserPassword("");
    setEditUserRole(u.role || "employee");
    setEditUserStatus(u.status || "active");
    setEditUserBirthdate(
      u.birthdate
        ? typeof u.birthdate === "string"
          ? u.birthdate.slice(0, 10)
          : new Date(u.birthdate).toISOString().slice(0, 10)
        : ""
    );
    setEditUserAnniversary(
      u.anniversary_date
        ? typeof u.anniversary_date === "string"
          ? u.anniversary_date.slice(0, 10)
          : new Date(u.anniversary_date).toISOString().slice(0, 10)
        : ""
    );
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserModal) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_user",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id: editUserModal.id,
        firstName: editUserFirstName,
        lastName: editUserLastName,
        email: editUserEmail,
        mobile: editUserMobile,
        password: editUserPassword,
        role: editUserRole,
        status: editUserStatus,
        birthdate: editUserBirthdate,
        anniversary_date: editUserAnniversary,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User updated successfully");
      setEditUserModal(null);
      fetchData();
    } else {
      alert(d.message || "Failed to update user");
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (id === 1) {
      alert("Primary administrator account cannot be deleted.");
      return;
    }
    if (!confirm("Are you sure you want to permanently delete this user account?")) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_user",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User account deleted successfully");
      fetchData();
    } else {
      alert(d.message || "Failed to delete user");
    }
  };

  const handleToggleUserStatus = async (id: number) => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_user_status",
        actorId: currentUser?.id,
        actorName: currentUser?.name || "Admin",
        id,
      }),
    });
    const d = await res.json();
    if (d.success) {
      notify(d.message || "User status updated");
      fetchData();
    } else {
      alert(d.message || "Failed to update status");
    }
  };

  const handleDeleteRecord = async (table: string, recordId: number) => {`;
content = content.replace(userHandlerTarget, userHandlers);

// 11. Put Guard Right Before `return (`
const returnRegex = /  return \(\r?\n    <div className="min-h-screen bg-white text-slate-900 flex flex-col">/;
const returnGuard = `  if (!isMounted) {
    return (
      <div className="min-h-screen bg-[#030611] text-slate-100 flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-slate-400 font-mono text-xs">
          <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
          <span>Loading Administrative Command Center...</span>
        </div>
      </div>
    );
  }

  // If not authenticated as admin, show secure gateway prompt
  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#030611] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[#070b18] border border-blue-900/60 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-blue-400 font-bold bg-blue-950/80 px-3 py-1 rounded-full border border-blue-800">
              Admin Access Guard
            </span>
            <h2 className="text-2xl font-bold text-white mt-2">Administrative Console Locked</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              This backend command center is strictly restricted. No one can log in with standard credentials without the Administrative Master Security Key.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-3">
            <Link
              href="/admin/login"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>Unlock at Secure Admin Gateway</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">`;
content = content.replace(returnRegex, returnGuard);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Successfully patched hooks, states, and handlers in page.tsx!");
