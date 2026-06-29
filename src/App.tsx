import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  User, 
  Plus, 
  BookOpen, 
  CheckCircle, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  Bot, 
  MessageCircle, 
  LogOut,
  Sliders,
  Wallet,
  Briefcase,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Send,
  HelpCircle,
  Check,
  ChevronRight,
  FileText
} from "lucide-react";

import { WritingTask, TaskBid, UserProfile, UserRole } from "./types";
import { INITIAL_USERS, INITIAL_TASKS, INITIAL_BIDS } from "./data";
import TaskBoard from "./components/TaskBoard";
import TaskDetails from "./components/TaskDetails";
import CreateTaskModal from "./components/CreateTaskModal";
import AuthScreen from "./components/AuthScreen";

interface ActivityEvent {
  id: string;
  event: string;
  details: string;
  date: string;
}

export default function App() {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("monica_logged_in") === "true";
  });

  // State from localStorage or fallback to initial data
  const [tasks, setTasks] = useState<WritingTask[]>(() => {
    const saved = localStorage.getItem("monica_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [bids, setBids] = useState<TaskBid[]>(() => {
    const saved = localStorage.getItem("monica_bids");
    return saved ? JSON.parse(saved) : INITIAL_BIDS;
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem("monica_users");
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  // Current active profile
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const savedRole = localStorage.getItem("monica_current_role");
    const role = (savedRole as UserRole) || "writer";
    return users.find((u) => u.role === role) || users[1]; // Default to Monica AI Assistant
  });

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    localStorage.setItem("monica_logged_in", "true");
    localStorage.setItem("monica_current_role", user.role);
    addActivity("Login Success", `Logged in successfully as ${user.name}`);
  };

  const handleRegisterUser = (newUser: UserProfile) => {
    setUsers((prev) => {
      const updated = [...prev, newUser];
      localStorage.setItem("monica_users", JSON.stringify(updated));
      return updated;
    });
    addActivity("Register Success", `New account registered: ${newUser.name} (${newUser.role})`);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("monica_logged_in");
    addActivity("Log Out", `Logged out from ${currentUser.name}`);
  };

  // bottom navigation tab: "dashboard", "jobs", "withdraw", "profile", "support"
  const [activeTab, setActiveTab] = useState<"dashboard" | "jobs" | "withdraw" | "profile" | "support">("dashboard");
  const [selectedTask, setSelectedTask] = useState<WritingTask | null>(null);
  
  // Modals / Panels
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  
  // Reloading state for dashboard micro-interaction
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Recent Activities
  const [recentActivity, setRecentActivity] = useState<ActivityEvent[]>(() => {
    const saved = localStorage.getItem("monica_activity");
    if (saved) return JSON.parse(saved);
    return [
      { id: "act-1", event: "Dashboard", details: "Dashboard Update!", date: "29 Jun 2026, 00:33 am" }
    ];
  });

  // Support/Monica Consultation Chat Room inside the Tab
  const [chatMessages, setChatMessages] = useState<Array<{ id: string; role: "user" | "assistant"; text: string }>>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am Monica, your expert AI Writing Consultant. I can help you draft winning bids, refine essay outlines, suggest peer-reviewed databases, explain complex style manuals (APA, MLA, IEEE), or edit paragraphs. How can I assist you today?"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Withdrawal form states
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("mpesa");
  const [withdrawDetails, setWithdrawDetails] = useState("");
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null);

  const KSH_RATE = 130; // 1 USD = 130 KES / KSH

  // Sync to localStorage on change
  useEffect(() => {
    localStorage.setItem("monica_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("monica_bids", JSON.stringify(bids));
  }, [bids]);

  useEffect(() => {
    localStorage.setItem("monica_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("monica_activity", JSON.stringify(recentActivity));
  }, [recentActivity]);

  const addActivity = (event: string, details: string) => {
    const newAct: ActivityEvent = {
      id: `act-${Date.now()}`,
      event,
      details,
      date: new Date().toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      })
    };
    setRecentActivity(prev => [newAct, ...prev]);
  };

  // Switch role profiles
  const handleSwitchUser = (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (targetUser) {
      setCurrentUser(targetUser);
      localStorage.setItem("monica_current_role", targetUser.role);
      setSelectedTask(null);
      setWithdrawSuccess(null);
      setWithdrawAmount("");
      addActivity("Profile Switch", `Switched active profile to ${targetUser.name} (${targetUser.role})`);
    }
  };

  // Dashboard Sync action
  const handleRefreshDashboard = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      addActivity("Dashboard Sync", "Manual dashboard metrics refresh completed.");
    }, 1000);
  };

  // 1. Post a new Writing Task (Client perspective)
  const handleCreateTask = (taskData: any) => {
    const newTask: WritingTask = {
      id: `task-${Date.now()}`,
      ...taskData,
      clientId: currentUser.id,
      clientName: currentUser.name,
      status: "open",
      assignedWriterId: null,
      assignedWriterName: null,
      submittedContent: null,
      submittedFileName: null,
      submittedAt: null,
      createdAt: new Date().toISOString()
    };

    setTasks((prev) => [newTask, ...prev]);
    addActivity("New Job Posted", `Created order: "${newTask.title}" with budget of $${taskData.budgetMin}-$${taskData.budgetMax}`);
  };

  // 2. Place a Bid (Writer perspective)
  const handlePlaceBid = (
    bidAmount: number, 
    deliveryTime: string, 
    proposal: string,
    aiOutline?: string[],
    aiSources?: string[],
    aiTips?: string[]
  ) => {
    if (!selectedTask) return;

    const newBid: TaskBid = {
      id: `bid-${Date.now()}`,
      taskId: selectedTask.id,
      writerId: currentUser.id,
      writerName: currentUser.name,
      writerRating: currentUser.rating,
      writerCompletedCount: currentUser.completedCount,
      amount: bidAmount,
      deliveryTime,
      proposal,
      status: "pending",
      createdAt: new Date().toISOString(),
      aiOutline,
      aiSources,
      aiTips
    };

    setBids((prev) => [newBid, ...prev]);
    setSelectedTask(prev => prev ? { ...prev } : null); // Trigger detail view update
    addActivity("Placed Bid", `Applied with bid KSH ${(bidAmount * KSH_RATE).toLocaleString()} on: "${selectedTask.title}"`);
  };

  // 3. Accept a Bid / Contract Writer (Client perspective)
  const handleAcceptBid = (bid: TaskBid) => {
    if (!selectedTask) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id
          ? {
              ...t,
              status: "assigned",
              assignedWriterId: bid.writerId,
              assignedWriterName: bid.writerName,
              budgetMax: bid.amount
            }
          : t
      )
    );

    setBids((prev) =>
      prev.map((b) =>
        b.taskId === selectedTask.id
          ? b.id === bid.id
            ? { ...b, status: "accepted" }
            : { ...b, status: "rejected" }
          : b
      )
    );

    setSelectedTask((prev) =>
      prev
        ? {
            ...prev,
            status: "assigned",
            assignedWriterId: bid.writerId,
            assignedWriterName: bid.writerName,
            budgetMax: bid.amount
          }
        : null
    );

    addActivity("Contract Active", `Assigned writer ${bid.writerName} to paper draft "${selectedTask.title}"`);
  };

  // 4. Submit completed paper manuscript (Writer perspective)
  const handleSubmitPaper = (content: string, fileName: string) => {
    if (!selectedTask) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id
          ? {
              ...t,
              status: "submitted",
              submittedContent: content,
              submittedFileName: fileName,
              submittedAt: new Date().toISOString()
            }
          : t
      )
    );

    setSelectedTask((prev) =>
      prev
        ? {
            ...prev,
            status: "submitted",
            submittedContent: content,
            submittedFileName: fileName,
            submittedAt: new Date().toISOString()
          }
        : null
    );

    addActivity("Paper Submitted", `Uploaded file "${fileName}" for: "${selectedTask.title}"`);
  };

  // 5. Approve & Release funds (Client perspective)
  const handleApprovePaper = () => {
    if (!selectedTask || !selectedTask.assignedWriterId) return;

    const payout = selectedTask.budgetMax;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id ? { ...t, status: "completed" } : t
      )
    );

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === selectedTask.clientId) {
          return {
            ...u,
            balance: Math.max(0, u.balance - payout),
            completedCount: u.completedCount + 1
          };
        }
        if (u.id === selectedTask.assignedWriterId) {
          return {
            ...u,
            balance: u.balance + payout,
            completedCount: u.completedCount + 1
          };
        }
        return u;
      })
    );

    // Sync active profile balance
    if (currentUser.id === selectedTask.clientId) {
      setCurrentUser((prev) => ({
        ...prev,
        balance: Math.max(0, prev.balance - payout),
        completedCount: prev.completedCount + 1
      }));
    } else if (currentUser.id === selectedTask.assignedWriterId) {
      setCurrentUser((prev) => ({
        ...prev,
        balance: prev.balance + payout,
        completedCount: prev.completedCount + 1
      }));
    }

    setSelectedTask((prev) =>
      prev ? { ...prev, status: "completed" } : null
    );

    addActivity("Payout Approved", `Funds of KSH ${(payout * KSH_RATE).toLocaleString()} released to writer for "${selectedTask.title}"`);
  };

  // Payout / Withdrawal execution
  const handleRequestWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please specify a valid positive cashing out amount.");
      return;
    }

    const usdEquivalent = amount / KSH_RATE;
    if (usdEquivalent > currentUser.balance) {
      alert(`Insufficient funds. Your balance is KSH ${(currentUser.balance * KSH_RATE).toLocaleString(undefined, { minimumFractionDigits: 2 })}.`);
      return;
    }

    // Deduct user balance
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return { ...u, balance: Math.max(0, u.balance - usdEquivalent) };
        }
        return u;
      })
    );

    setCurrentUser((prev) => ({
      ...prev,
      balance: Math.max(0, prev.balance - usdEquivalent)
    }));

    addActivity(
      "Cash Out requested",
      `Initiated withdrawal of KSH ${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} via ${withdrawMethod.toUpperCase()}`
    );

    setWithdrawSuccess(`Success! Your cash-out request of KSH ${amount.toLocaleString()} has been sent to your M-Pesa/Bank agent. Expected processing time: under 1 hour.`);
    setWithdrawAmount("");
    setWithdrawDetails("");
  };

  // Support/Monica Consultation chat send
  const handleSendSupportMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = { id: String(Date.now()), role: "user" as const, text: chatInput };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsChatLoading(true);
    setChatError(null);

    try {
      const promptMessages = [...chatMessages.map(m => ({ role: m.role === "user" ? "user" : "assistant", text: m.text })), { role: "user", text: chatInput }];
      
      const response = await fetch("/api/monica/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: promptMessages,
          currentTask: selectedTask || undefined
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact Monica AI API");
      }

      const data = await response.json();
      setChatMessages((prev) => [...prev, { id: String(Date.now() + 1), role: "assistant", text: data.text }]);
    } catch (err: any) {
      console.error(err);
      setChatError("Monica is offline or busy. Let's use standard assistance.");
      // fallback mock response
      setTimeout(() => {
        setChatMessages((prev) => [...prev, {
          id: String(Date.now() + 1),
          role: "assistant",
          text: `Got your request! As Monica, I suggest analyzing East Africa's environmental policy landscapes with clean structure, emphasizing feed-in tariffs in Kenya and focusing closely on local data science models.`
        }]);
      }, 1000);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Quick stats calculations for summary cards
  const activeBidsCount = bids.filter(b => b.writerId === currentUser.id && b.status === "pending").length;
  const pendingSubmissionsCount = tasks.filter(t => t.assignedWriterId === currentUser.id && t.status === "assigned").length;

  if (!isLoggedIn) {
    return (
      <AuthScreen 
        onLoginSuccess={handleLoginSuccess}
        users={users}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col font-sans selection:bg-cyan-500 selection:text-neutral-900 pb-20 sm:pb-24">
      
      {/* Simulation / Role Selection Bar */}
      <div className="bg-neutral-900 px-4 py-2.5 text-xs text-neutral-300 border-b border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-2.5 z-40">
        <div className="flex items-center gap-2">
          <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold uppercase tracking-wider text-cyan-400 text-[10px]">Monica Sandbox Simulator:</span>
          <span className="text-neutral-400">Toggle perspectives to test full client-to-writer bidding & escrow release</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] text-neutral-400 font-medium">Select Profile:</span>
          <select
            value={currentUser.id}
            onChange={(e) => handleSwitchUser(e.target.value)}
            className="bg-neutral-800 border border-neutral-700 text-neutral-200 rounded px-2.5 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer font-medium"
          >
            <optgroup label="Academic Students & Clients">
              {users.filter(u => u.role === "client").map(u => (
                <option key={u.id} value={u.id}>🎓 {u.name} (Client)</option>
              ))}
            </optgroup>
            <optgroup label="Expert Research Writers">
              {users.filter(u => u.role === "writer").map(u => (
                <option key={u.id} value={u.id}>✏️ {u.name} (Writer)</option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {/* Header exactly matched to premium look */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 px-4 sm:px-8 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          {/* Logo element resembling Arcade Writers exact branding */}
          <div className="w-8 h-8 rounded bg-[#00bcd4] flex items-center justify-center text-white shadow-xs">
            <BookOpen className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-800 font-display flex items-center gap-2">
            Monica <span className="text-cyan-500 font-bold">Writers</span>
          </h1>
        </div>

        {/* User Balance widget */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-1">
            <img
              src={currentUser.avatar}
              className="w-8 h-8 rounded-full border border-neutral-200 object-cover shrink-0"
              alt={currentUser.name}
            />
            <div className="text-left text-xs hidden md:block">
              <p className="font-semibold text-neutral-700">{currentUser.name}</p>
              <p className="text-[10px] text-neutral-400 capitalize">{currentUser.role} Account</p>
            </div>
          </div>
          
          <button 
            title="Reload metrics"
            onClick={handleRefreshDashboard}
            className={`p-2 hover:bg-neutral-100 rounded-lg text-neutral-400 hover:text-neutral-600 transition-colors ${isRefreshing ? "animate-spin text-cyan-500" : ""}`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button 
            title="Sign Out"
            onClick={handleLogout}
            className="p-2 hover:bg-neutral-100 hover:text-red-500 rounded-lg text-neutral-400 transition-colors flex items-center justify-center"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* If Selected Task is open, show details view */}
        {selectedTask ? (
          <TaskDetails
            task={selectedTask}
            bids={bids}
            currentUser={currentUser}
            onBack={() => {
              setSelectedTask(null);
            }}
            onPlaceBid={handlePlaceBid}
            onAcceptBid={handleAcceptBid}
            onSubmitPaper={handleSubmitPaper}
            onApprovePaper={handleApprovePaper}
            onOpenMonicaConsultant={() => setActiveTab("support")}
          />
        ) : (
          
          // Switch between bottom tab options
          <>
            {activeTab === "dashboard" && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Visual Grid Stats precisely matching user's uploaded dashboard screenshot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Card 1: Wallet Balance */}
                  <div 
                    onClick={() => setActiveTab("withdraw")}
                    className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs flex flex-col justify-between hover:border-cyan-400 transition-all cursor-pointer group relative overflow-hidden"
                  >
                    <div className="absolute right-2 top-2 text-neutral-200 group-hover:text-cyan-400 transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-sm text-neutral-400 font-medium">Wallet Balance</span>
                      <span className="text-2xl font-bold text-neutral-800 mt-2.5 block tracking-tight">
                        KSH {(currentUser.balance * KSH_RATE).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="mt-4">
                      <span className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1">
                        ↑ Ready to cash out
                      </span>
                    </div>
                  </div>

                  {/* Card 2: Available Bids */}
                  <div 
                    onClick={() => setActiveTab("jobs")}
                    className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs flex flex-col justify-between hover:border-cyan-400 transition-all cursor-pointer group"
                  >
                    <div>
                      <span className="text-sm text-neutral-400 font-medium">Available Bids</span>
                      <span className="text-2xl font-bold text-neutral-800 mt-2.5 block tracking-tight">
                        {tasks.filter(t => t.status === "open").length}
                      </span>
                    </div>
                    <div className="mt-4">
                      <span className="text-xs text-sky-600 bg-sky-50 border border-sky-100 px-2.5 py-1 rounded-md font-medium inline-block">
                        Keep bidding smart
                      </span>
                    </div>
                  </div>

                  {/* Card 3: Pending Submission */}
                  <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-sm text-neutral-400 font-medium">Pending Submission</span>
                      <span className="text-2xl font-bold text-neutral-800 mt-2.5 block tracking-tight">
                        {currentUser.role === "writer" 
                          ? tasks.filter(t => t.assignedWriterId === currentUser.id && t.status === "assigned").length
                          : tasks.filter(t => t.clientId === currentUser.id && t.status === "assigned").length}
                      </span>
                    </div>
                    <div className="mt-4">
                      <span className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md font-medium inline-block">
                        All clear
                      </span>
                    </div>
                  </div>

                  {/* Card 4: Status */}
                  <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-sm text-neutral-400 font-medium">Status</span>
                      <span className="text-2xl font-bold text-neutral-800 mt-2.5 block tracking-tight">
                        {currentUser.completedCount > 0 ? "Active Pro" : "Dormant"}
                      </span>
                    </div>
                    <div className="mt-4">
                      {currentUser.completedCount > 0 ? (
                        <span className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md font-medium inline-block">
                          Verified account
                        </span>
                      ) : (
                        <span className="text-xs text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-md font-medium inline-block">
                          Dormant account
                        </span>
                      )}
                    </div>
                  </div>

                </div>

                {/* Main Card Section: Pending Submission matching layout */}
                <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-neutral-700">Your Pending Submission</h3>
                    <button 
                      onClick={handleRefreshDashboard}
                      className={`p-1.5 text-neutral-400 hover:text-neutral-600 rounded-lg hover:bg-neutral-100 transition-all ${isRefreshing ? "animate-spin text-cyan-500" : ""}`}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="p-10 text-center flex flex-col items-center justify-center space-y-4">
                    {/* Check if user actually has pending work */}
                    {(currentUser.role === "writer" 
                      ? tasks.filter(t => t.assignedWriterId === currentUser.id && t.status === "assigned")
                      : tasks.filter(t => t.clientId === currentUser.id && t.status === "assigned")
                    ).length === 0 ? (
                      <>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-xs font-semibold text-emerald-700">No pending submissions</span>
                        </div>
                        <p className="text-neutral-500 text-sm max-w-md">
                          Great! You have no uploads due right now.
                        </p>
                        <button
                          onClick={() => setActiveTab("jobs")}
                          className="bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-200 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-xs active:scale-98"
                        >
                          Browse Jobs
                        </button>
                      </>
                    ) : (
                      <div className="w-full max-w-xl text-left space-y-3.5">
                        <div className="p-3 bg-cyan-50 border border-cyan-100 rounded-lg text-xs text-cyan-800 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-cyan-600" />
                          You have pending writing assignments. Access them below to finalize:
                        </div>
                        {(currentUser.role === "writer" 
                          ? tasks.filter(t => t.assignedWriterId === currentUser.id && t.status === "assigned")
                          : tasks.filter(t => t.clientId === currentUser.id && t.status === "assigned")
                        ).map((task) => (
                          <div 
                            key={task.id}
                            onClick={() => setSelectedTask(task)}
                            className="p-4 border border-neutral-200 hover:border-cyan-400 bg-neutral-50 hover:bg-white rounded-xl transition-all cursor-pointer flex justify-between items-center"
                          >
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-cyan-600 uppercase tracking-wider">{task.discipline}</p>
                              <p className="text-sm font-semibold text-neutral-800">{task.title}</p>
                              <p className="text-xs text-neutral-400">Pages: {task.pages} • Words: {task.words}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Activity Table matching the layout exactly */}
                <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-neutral-200">
                    <h3 className="text-base font-semibold text-neutral-700">Recent Activity</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-neutral-50/70 border-b border-neutral-200 text-xs font-semibold text-neutral-500 uppercase">
                          <th className="px-6 py-3.5">Event</th>
                          <th className="px-6 py-3.5">Details</th>
                          <th className="px-6 py-3.5">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-sm text-neutral-600">
                        {recentActivity.map((act) => (
                          <tr key={act.id} className="hover:bg-neutral-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-neutral-800">{act.event}</td>
                            <td className="px-6 py-4">{act.details}</td>
                            <td className="px-6 py-4 text-neutral-400 text-xs">{act.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {activeTab === "jobs" && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Jobs search layout */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h2 className="text-lg font-display font-bold text-neutral-800">Available Academic Orders</h2>
                    <p className="text-xs text-neutral-500">Apply and place smart bids utilizing Monica AI cover-letters</p>
                  </div>
                  {currentUser.role === "client" && (
                    <button
                      onClick={() => setIsCreateTaskOpen(true)}
                      className="bg-[#00bcd4] hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Post Academic Order
                    </button>
                  )}
                </div>

                <TaskBoard
                  tasks={tasks}
                  onSelectTask={setSelectedTask}
                  userRole={currentUser.role}
                  onOpenCreateTask={() => setIsCreateTaskOpen(true)}
                />
              </div>
            )}

            {activeTab === "withdraw" && (
              <div className="max-w-2xl mx-auto bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden p-6 sm:p-8 space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-lg font-display font-bold text-neutral-800">Cash Out Desk</h2>
                  <p className="text-xs text-neutral-500">Instant withdrawal of your accrued academic writing revenue</p>
                </div>

                <div className="p-5 bg-gradient-to-r from-neutral-50 to-cyan-50/30 border border-neutral-200 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Available balance</p>
                    <p className="text-2xl font-bold text-neutral-800 tracking-tight">
                      KSH {(currentUser.balance * KSH_RATE).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-[10px] text-cyan-600 font-semibold mt-0.5">Equivalent: ${currentUser.balance.toFixed(2)} USD</p>
                  </div>
                  <Wallet className="w-8 h-8 text-cyan-500 shrink-0" />
                </div>

                {withdrawSuccess && (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{withdrawSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleRequestWithdraw} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                      Amount to Cash Out (KSH)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-neutral-400 font-medium text-sm">KSH</span>
                      <input
                        type="number"
                        required
                        min={100}
                        max={currentUser.balance * KSH_RATE}
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder="e.g. 15,000"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-12 pr-4 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">
                      Select Cash-out Method
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setWithdrawMethod("mpesa")}
                        className={`p-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                          withdrawMethod === "mpesa"
                            ? "bg-cyan-500 text-white border-cyan-500"
                            : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        M-Pesa Express
                      </button>
                      <button
                        type="button"
                        onClick={() => setWithdrawMethod("bank")}
                        className={`p-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                          withdrawMethod === "bank"
                            ? "bg-cyan-500 text-white border-cyan-500"
                            : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        Local Bank (KES)
                      </button>
                      <button
                        type="button"
                        onClick={() => setWithdrawMethod("paypal")}
                        className={`p-3 text-xs font-semibold rounded-xl border text-center transition-all ${
                          withdrawMethod === "paypal"
                            ? "bg-cyan-500 text-white border-cyan-500"
                            : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                        }`}
                      >
                        PayPal Account
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                      Recipient / Account details
                    </label>
                    <input
                      type="text"
                      required
                      value={withdrawDetails}
                      onChange={(e) => setWithdrawDetails(e.target.value)}
                      placeholder={
                        withdrawMethod === "mpesa" ? "e.g. 0712345678 (Registered Name)" :
                        withdrawMethod === "bank" ? "e.g. KCB Bank, Account No. 1122334455" :
                        "e.g. write-payout@paypal.com"
                      }
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-xs"
                  >
                    Confirm Escrow Cash-out
                  </button>
                </form>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="max-w-2xl mx-auto bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden p-6 sm:p-8 space-y-6 animate-fade-in">
                <div className="flex items-center space-x-4">
                  <img
                    src={currentUser.avatar}
                    className="w-16 h-16 rounded-full border border-neutral-200 object-cover shrink-0"
                    alt={currentUser.name}
                  />
                  <div>
                    <h2 className="text-xl font-bold text-neutral-800">{currentUser.name}</h2>
                    <p className="text-xs text-neutral-500 capitalize">{currentUser.role} Account Profile</p>
                    <p className="text-xs text-cyan-500 font-semibold mt-1">
                      Score: ★ {currentUser.rating} ({currentUser.completedCount} assignments)
                    </p>
                  </div>
                </div>

                <div className="border-t border-neutral-100 pt-5 space-y-4 text-xs text-neutral-600">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-bold uppercase tracking-wider text-neutral-400 block mb-1">Email Address</span>
                      <span className="text-neutral-800 font-medium">{currentUser.email}</span>
                    </div>
                    <div>
                      <span className="font-bold uppercase tracking-wider text-neutral-400 block mb-1">Security Group</span>
                      <span className="text-neutral-800 font-medium">Verified Academic Specialist</span>
                    </div>
                  </div>

                  <div>
                    <span className="font-bold uppercase tracking-wider text-neutral-400 block mb-1">Expert Disciplines & Skills</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {currentUser.role === "writer" ? (
                        <>
                          <span className="bg-neutral-100 px-2.5 py-1 rounded">Environmental Economics</span>
                          <span className="bg-neutral-100 px-2.5 py-1 rounded">Data Science & Finance</span>
                          <span className="bg-neutral-100 px-2.5 py-1 rounded">Behavioral Psychology</span>
                          <span className="bg-neutral-100 px-2.5 py-1 rounded">Comparative Literature</span>
                        </>
                      ) : (
                        <>
                          <span className="bg-neutral-100 px-2.5 py-1 rounded">Academic Coordinator</span>
                          <span className="bg-neutral-100 px-2.5 py-1 rounded">Syllabus Quality Assurance</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="font-bold uppercase tracking-wider text-neutral-400 block mb-1">Biographical Background</span>
                    <p className="leading-relaxed bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-neutral-700">
                      {currentUser.role === "writer" 
                        ? "Specialized postgrad scholarly content author and research strategist. Active platform publisher focusing on empirical review structures and rigorous APA formatting compliance."
                        : "Postgraduate syllabus reviewer assisting students globally in vetting academic source formulations and comparative economics analyses."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-100 flex justify-end">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "support" && (
              <div className="max-w-3xl mx-auto bg-white rounded-xl border border-neutral-200 shadow-2xl overflow-hidden flex flex-col h-[550px] animate-fade-in">
                
                {/* Support header */}
                <div className="px-6 py-4 border-b border-neutral-200 bg-gradient-to-r from-neutral-50 to-cyan-50/20 flex items-center space-x-3 shrink-0">
                  <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-white">
                    <Sparkles className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-neutral-800">Monica AI Consultation Desk</h2>
                    <p className="text-[10px] text-neutral-400">Expert academic guidelines, formatting edits, and research outlines</p>
                  </div>
                </div>

                {/* Messages body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-neutral-50/50">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-neutral-900 text-white rounded-tr-none"
                          : "bg-white text-neutral-800 rounded-tl-none border border-neutral-200 shadow-xs"
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] bg-white border border-neutral-200 rounded-2xl rounded-tl-none p-4 text-xs text-neutral-400 flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-500" />
                        Monica is thinking...
                      </div>
                    </div>
                  )}

                  {chatError && (
                    <div className="p-3 bg-red-50 text-red-800 rounded-xl text-[10px] border border-red-100">
                      {chatError}
                    </div>
                  )}
                </div>

                {/* Support Suggested buttons */}
                <div className="px-6 py-2 border-t border-neutral-100 bg-white/50 shrink-0 flex gap-2 overflow-x-auto">
                  <button 
                    onClick={() => setChatInput("Draft a winning research bid proposal overview")}
                    className="text-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 transition-colors shrink-0"
                  >
                    Draft bid template
                  </button>
                  <button 
                    onClick={() => setChatInput("Explain the difference between APA 7 and MLA 9")}
                    className="text-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 transition-colors shrink-0"
                  >
                    APA 7 vs MLA 9
                  </button>
                  <button 
                    onClick={() => setChatInput("Give me a structure for Environmental Economics paper")}
                    className="text-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 transition-colors shrink-0"
                  >
                    Essay outline help
                  </button>
                </div>

                {/* Support Input Form */}
                <form onSubmit={handleSendSupportMessage} className="p-4 border-t border-neutral-200 bg-white flex gap-2 shrink-0">
                  <input
                    type="text"
                    required
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask Monica for assistance with writing essays or formatting styles..."
                    className="flex-1 bg-neutral-50 text-xs border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-1 focus:ring-cyan-500 transition-all text-neutral-800 placeholder-neutral-400"
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    className="bg-neutral-900 text-white rounded-xl p-2.5 hover:bg-neutral-800 disabled:opacity-40 transition-colors"
                  >
                    <Send className="w-4 h-4 text-cyan-400" />
                  </button>
                </form>

              </div>
            )}
          </>

        )}

      </main>

      {/* Persistent Bottom Tab Navigation exactly matching the screen layout */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 z-45 shadow-lg select-none">
        <div className="max-w-md mx-auto px-4 py-2 flex items-center justify-between text-center">
          
          {/* Tab 1: Dashboard */}
          <button
            onClick={() => { setActiveTab("dashboard"); setSelectedTask(null); }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "dashboard" ? "text-cyan-500 font-semibold" : "text-neutral-400 hover:text-neutral-600"
            }`}
          >
            <TrendingUp className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Dashboard</span>
          </button>

          {/* Tab 2: Jobs */}
          <button
            onClick={() => { setActiveTab("jobs"); setSelectedTask(null); }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "jobs" ? "text-cyan-500 font-semibold" : "text-neutral-400 hover:text-neutral-600"
            }`}
          >
            <Briefcase className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Jobs</span>
          </button>

          {/* Tab 3: Withdraw */}
          <button
            onClick={() => { setActiveTab("withdraw"); setSelectedTask(null); }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "withdraw" ? "text-cyan-500 font-semibold" : "text-neutral-400 hover:text-neutral-600"
            }`}
          >
            <Wallet className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Withdraw</span>
          </button>

          {/* Tab 4: Profile */}
          <button
            onClick={() => { setActiveTab("profile"); setSelectedTask(null); }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "profile" ? "text-cyan-500 font-semibold" : "text-neutral-400 hover:text-neutral-600"
            }`}
          >
            <User className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Profile</span>
          </button>

          {/* Tab 5: Support */}
          <button
            onClick={() => { setActiveTab("support"); setSelectedTask(null); }}
            className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "support" ? "text-cyan-500 font-semibold" : "text-neutral-400 hover:text-neutral-600"
            }`}
          >
            <MessageCircle className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Support</span>
          </button>

        </div>
      </footer>

      {/* Post Writing Order Modal */}
      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={() => setIsCreateTaskOpen(false)}
        onSubmit={handleCreateTask}
      />

    </div>
  );
}
