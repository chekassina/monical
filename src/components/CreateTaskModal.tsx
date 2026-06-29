import React, { useState } from "react";
import { X, ClipboardList, BookOpen, Clock, DollarSign, AlignLeft, Calendar } from "lucide-react";
import { WritingTask, AcademicLevel, FormatStyle } from "../types";

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: Omit<WritingTask, "id" | "clientId" | "clientName" | "status" | "assignedWriterId" | "assignedWriterName" | "submittedContent" | "submittedFileName" | "submittedAt" | "createdAt">) => void;
}

const DISCIPLINES = [
  "Environmental Studies",
  "Computer Science",
  "Behavioral Psychology",
  "Comparative Literature",
  "Business & Marketing",
  "Macroeconomics",
  "World History",
  "Public Health",
  "Political Science",
  "Sociology",
  "Organic Chemistry",
  "Nursing"
];

export default function CreateTaskModal({ isOpen, onClose, onSubmit }: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [discipline, setDiscipline] = useState("Environmental Studies");
  const [level, setLevel] = useState<AcademicLevel>("Undergraduate");
  const [pages, setPages] = useState(2);
  const [style, setStyle] = useState<FormatStyle>("APA");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineTime, setDeadlineTime] = useState("12:00");
  const [budgetMin, setBudgetMin] = useState(40);
  const [budgetMax, setBudgetMax] = useState(80);
  const [instructions, setInstructions] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !topic.trim() || !instructions.trim() || !deadlineDate) {
      alert("Please fill in all required fields (Title, Topic, Deadline, and Instructions).");
      return;
    }

    const deadlineIso = new Date(`${deadlineDate}T${deadlineTime}`).toISOString();
    const words = pages * 275;

    onSubmit({
      title,
      topic,
      discipline,
      level,
      pages,
      words,
      style,
      deadline: deadlineIso,
      budgetMin,
      budgetMax,
      instructions
    });

    // Reset fields
    setTitle("");
    setTopic("");
    setPages(2);
    setDeadlineDate("");
    setInstructions("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-neutral-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-50 border-b border-neutral-200">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-neutral-900 text-white rounded-lg">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-neutral-900">Post a Writing Order</h2>
              <p className="text-xs text-neutral-500">Let talented academic writers bid on your custom paper requirements</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-neutral-100 rounded-full text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
              Task/Essay Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Role of Artificial Intelligence in Diagnosing Diabetic Retinopathy"
              className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white text-sm text-neutral-900 placeholder-neutral-400 border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all"
            />
          </div>

          {/* Topic / Summary */}
          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
              General Topic Brief <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Deep learning models applied to fundus photography, comparing clinical accuracy with human experts."
              className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white text-sm text-neutral-900 placeholder-neutral-400 border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Discipline */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Discipline
              </label>
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white text-sm text-neutral-900 border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Academic Level */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Academic Level
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {(["High School", "College", "Undergraduate", "Master's", "PhD"] as AcademicLevel[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLevel(l)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      level === l
                        ? "bg-neutral-900 text-white border-neutral-900 font-medium"
                        : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Pages */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Length (Pages / Words)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={pages}
                  onChange={(e) => setPages(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 bg-neutral-50 text-center text-sm text-neutral-900 border border-neutral-200 rounded-xl py-2 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <span className="text-xs text-neutral-500">
                  ≈ {pages * 275} words
                </span>
              </div>
            </div>

            {/* Formatting Style */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Formatting Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as FormatStyle)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm"
              >
                {(["APA", "MLA", "Harvard", "Chicago", "IEEE", "Other"] as FormatStyle[]).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Price Range (USD)
              </label>
              <div className="flex items-center space-x-1">
                <span className="text-xs text-neutral-400">$</span>
                <input
                  type="number"
                  min={10}
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-14 bg-neutral-50 text-center text-xs text-neutral-900 border border-neutral-200 rounded-lg py-1.5"
                  placeholder="Min"
                />
                <span className="text-neutral-400 text-xs">to</span>
                <span className="text-xs text-neutral-400">$</span>
                <input
                  type="number"
                  min={10}
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(Math.max(budgetMin, parseInt(e.target.value) || budgetMin))}
                  className="w-14 bg-neutral-50 text-center text-xs text-neutral-900 border border-neutral-200 rounded-lg py-1.5"
                  placeholder="Max"
                />
              </div>
            </div>
          </div>

          {/* Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Deadline Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className="w-full bg-neutral-50 text-sm text-neutral-900 border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
                Deadline Time
              </label>
              <input
                type="time"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
                className="w-full bg-neutral-50 text-sm text-neutral-900 border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1.5">
              Detailed Instructions, Guidelines & Rubric <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Paste the full essay requirements here. Mention writing guidelines, required textbooks, source citations, specific arguments, questions to answer, or structural outline criteria."
              className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white text-sm text-neutral-900 placeholder-neutral-400 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all resize-none"
            />
          </div>

          {/* Note */}
          <div className="p-3.5 bg-amber-50/50 border border-amber-100 rounded-xl text-xs text-neutral-600">
            <strong>Pro Tip:</strong> Be as detailed as possible. Incomplete requirements lead to inaccurate bids. You can also consult the **Monica AI Co-Pilot** in the main view to help refine your guidelines!
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-neutral-200 text-sm font-medium text-neutral-600 rounded-xl hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-medium rounded-xl shadow-xs transition-colors"
            >
              Post Order & Open Bidding
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
