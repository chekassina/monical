import React, { useState } from "react";
import { Search, Filter, ArrowUpDown, DollarSign, BookOpen, Clock, Tag, ChevronRight, Award, Layers } from "lucide-react";
import { WritingTask, UserRole } from "../types";

interface TaskBoardProps {
  tasks: WritingTask[];
  onSelectTask: (task: WritingTask) => void;
  userRole: UserRole;
  onOpenCreateTask: () => void;
}

export default function TaskBoard({ tasks, onSelectTask, userRole, onOpenCreateTask }: TaskBoardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDiscipline, setSelectedDiscipline] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "budget" | "deadline">("newest");

  // Filter tasks that are "open" so that writers browse fresh orders.
  // Clients can see all open tasks as well.
  const openTasks = tasks.filter((t) => t.status === "open");

  // Apply filters
  const filteredTasks = openTasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.discipline.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDiscipline =
      selectedDiscipline === "All" || task.discipline === selectedDiscipline;
    
    const matchesLevel =
      selectedLevel === "All" || task.level === selectedLevel;

    return matchesSearch && matchesDiscipline && matchesLevel;
  });

  // Apply sorting
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "budget") {
      return b.budgetMax - a.budgetMax;
    }
    if (sortBy === "deadline") {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    // "newest"
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Extract unique disciplines for filtering
  const disciplines = ["All", ...Array.from(new Set(openTasks.map((t) => t.discipline)))];
  const academicLevels = ["All", "High School", "College", "Undergraduate", "Master's", "PhD"];

  // Helper for deadline countdown
  const getDeadlineText = (isoString: string) => {
    const diff = new Date(isoString).getTime() - Date.now();
    if (diff < 0) return "Expired";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `${days}d ${hours}h left`;
    return `${hours}h left`;
  };

  return (
    <div className="space-y-6">
      
      {/* Banner / Headline */}
      <div className="bg-neutral-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial from-neutral-800/60 to-transparent pointer-events-none" />
        <div className="max-w-xl relative z-10 space-y-3.5">
          <span className="text-xs font-semibold bg-amber-500 text-neutral-950 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Premium Academic Freelancing
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Monica Bidding Board
          </h1>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Where top-tier academic experts and clients meet. Post custom requirements, receive competitive writing bids, and collaborate securely. Powered by Monica AI co-pilot.
          </p>
          <div className="flex gap-3 pt-1.5">
            {userRole === "client" ? (
              <button
                onClick={onOpenCreateTask}
                className="bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-98"
              >
                Post New Writing Order
              </button>
            ) : (
              <div className="text-xs text-neutral-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Active Writers Dashboard Mode
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between">
          <span className="text-xs text-neutral-400 font-medium">Available Orders</span>
          <span className="text-xl font-display font-bold text-neutral-900 mt-1">{openTasks.length} Tasks</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between">
          <span className="text-xs text-neutral-400 font-medium">Average Order Budget</span>
          <span className="text-xl font-display font-bold text-neutral-900 mt-1">
            ${openTasks.length > 0 ? Math.round(openTasks.reduce((acc, curr) => acc + curr.budgetMax, 0) / openTasks.length) : 0}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between">
          <span className="text-xs text-neutral-400 font-medium">Guaranteed Quality</span>
          <span className="text-xl font-display font-bold text-neutral-900 mt-1">100% Secure</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-xs flex flex-col justify-between">
          <span className="text-xs text-neutral-400 font-medium">Assistance Engine</span>
          <span className="text-xl font-display font-bold text-amber-600 mt-1 flex items-center gap-1">
            Monica AI
          </span>
        </div>
      </div>

      {/* Filter and Sorting Header */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic, keyword, discipline..."
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:bg-white transition-all"
            />
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-4 h-4 text-neutral-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-neutral-50 border border-neutral-200 text-xs rounded-xl px-3 py-2 text-neutral-700 focus:outline-none"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="budget">Sort: Highest Budget</option>
              <option value="deadline">Sort: Tightest Deadline</option>
            </select>
          </div>
        </div>

        {/* Filter categories */}
        <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3">
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mr-1.5 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Subjects
          </span>
          <div className="flex flex-wrap gap-1.5">
            {disciplines.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDiscipline(d)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                  selectedDiscipline === d
                    ? "bg-neutral-900 border-neutral-900 text-white font-medium"
                    : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Academic Level */}
        <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100/50 pt-3">
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mr-1.5 flex items-center gap-1">
            <Layers className="w-3 h-3" /> Level
          </span>
          <div className="flex flex-wrap gap-1.5">
            {academicLevels.map((l) => (
              <button
                key={l}
                onClick={() => setSelectedLevel(l)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                  selectedLevel === l
                    ? "bg-amber-500 border-amber-500 text-neutral-950 font-medium"
                    : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {sortedTasks.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-2xl p-10 text-center">
            <p className="text-neutral-500 text-sm font-medium">No open writing orders match your filters.</p>
            <p className="text-xs text-neutral-400 mt-1">Try clearing your search query or subject criteria.</p>
          </div>
        ) : (
          sortedTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => onSelectTask(task)}
              className="bg-white border border-neutral-200 hover:border-neutral-400/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2.5 flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded">
                    {task.discipline}
                  </span>
                  <span className="text-xs text-neutral-400 font-medium">•</span>
                  <span className="text-xs text-neutral-500 font-medium">{task.level}</span>
                  <span className="text-xs text-neutral-400 font-medium">•</span>
                  <span className="text-xs text-neutral-500 font-medium">{task.style} Style</span>
                </div>

                <h3 className="text-base font-display font-semibold text-neutral-900 group-hover:text-amber-600 transition-colors truncate">
                  {task.title}
                </h3>

                <p className="text-sm text-neutral-500 line-clamp-2 max-w-2xl leading-relaxed">
                  {task.topic}
                </p>

                <div className="flex items-center gap-4 flex-wrap text-xs text-neutral-500 pt-1">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{task.pages} Pages ({task.words} words)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    <span className="font-medium text-neutral-700">
                      {getDeadlineText(task.deadline)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price & Action Block */}
              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 border-neutral-100 pt-4 md:pt-0 shrink-0 gap-2.5">
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold">Est. Budget</p>
                  <p className="text-base font-display font-bold text-neutral-900">
                    KSH {(task.budgetMin * 130).toLocaleString()} - KSH {(task.budgetMax * 130).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-neutral-400">(${task.budgetMin} - ${task.budgetMax} USD)</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-amber-600 px-3 py-1.5 bg-amber-50 rounded-xl group-hover:bg-amber-100 transition-all flex items-center gap-1">
                    Apply & Bid <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
