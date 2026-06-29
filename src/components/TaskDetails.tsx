import React, { useState } from "react";
import { ArrowLeft, BookOpen, Clock, FileText, User, Send, CheckCircle, Sparkles, AlertCircle, RefreshCw, Trophy, Download, DollarSign, ExternalLink } from "lucide-react";
import { WritingTask, TaskBid, UserProfile, FormatStyle } from "../types";
import { INITIAL_USERS } from "../data";

interface TaskDetailsProps {
  task: WritingTask;
  bids: TaskBid[];
  currentUser: UserProfile;
  onBack: () => void;
  onPlaceBid: (bidAmount: number, deliveryTime: string, proposal: string, aiOutline?: string[], aiSources?: string[], aiTips?: string[]) => void;
  onAcceptBid: (bid: TaskBid) => void;
  onSubmitPaper: (content: string, fileName: string) => void;
  onApprovePaper: () => void;
  onOpenMonicaConsultant: () => void;
}

export default function TaskDetails({
  task,
  bids,
  currentUser,
  onBack,
  onPlaceBid,
  onAcceptBid,
  onSubmitPaper,
  onApprovePaper,
  onOpenMonicaConsultant
}: TaskDetailsProps) {
  const [bidAmount, setBidAmount] = useState(task.budgetMin + Math.round((task.budgetMax - task.budgetMin) / 2));
  const [deliveryTime, setDeliveryTime] = useState("3 days");
  const [proposal, setProposal] = useState("");
  const [paperText, setPaperText] = useState("");
  const [fileName, setFileName] = useState("");
  const [isAiDrafting, setIsAiDrafting] = useState(false);
  const [aiDraftError, setAiDraftError] = useState<string | null>(null);

  // Temporary storage of drafted AI details
  const [aiOutline, setAiOutline] = useState<string[] | undefined>(undefined);
  const [aiSources, setAiSources] = useState<string[] | undefined>(undefined);
  const [aiTips, setAiTips] = useState<string[] | undefined>(undefined);

  // Check if current writer already bid
  const myBid = bids.find((b) => b.taskId === task.id && b.writerId === currentUser.id);

  // Format date helper
  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Automated Monica AI Bid Drafting
  const handleAiDraftProposal = async () => {
    setIsAiDrafting(true);
    setAiDraftError(null);
    try {
      const response = await fetch("/api/monica/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          topic: task.topic,
          level: task.level,
          discipline: task.discipline,
          instructions: task.instructions,
          pages: task.pages,
          bidAmount: bidAmount,
          style: task.style
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact Monica AI API");
      }

      const data = await response.json();
      
      // Update fields
      setProposal(data.pitch || "");
      setAiOutline(data.outline || []);
      setAiSources(data.sources || []);
      setAiTips(data.tips || []);
    } catch (err: any) {
      console.error(err);
      setAiDraftError("Failed to auto-draft proposal. Please verify your internet connection or try again.");
    } finally {
      setIsAiDrafting(false);
    }
  };

  const handlePlaceBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal.trim()) {
      alert("Please enter a custom proposal or use Monica AI to auto-draft one.");
      return;
    }
    onPlaceBid(bidAmount, deliveryTime, proposal, aiOutline, aiSources, aiTips);
  };

  const handlePaperSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperText.trim()) {
      alert("Please write or paste your completed paper draft.");
      return;
    }
    const finalFileName = fileName.trim() || `${task.title.replace(/\s+/g, "_").substring(0, 30)}_Submission.docx`;
    onSubmitPaper(paperText, finalFileName);
    setPaperText("");
    setFileName("");
  };

  // Filter bids placed for this specific task
  const taskBids = bids.filter((b) => b.taskId === task.id);

  return (
    <div className="space-y-6">
      
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 font-medium transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bidding Board
      </button>

      {/* Main Grid: Details on Left, Interactive actions on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Requirements Sheet */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Info Sheet */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs space-y-6">
            
            {/* Subject and levels */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs bg-neutral-900 text-white px-3 py-1 rounded-md font-semibold tracking-wide">
                {task.discipline}
              </span>
              <span className="text-xs bg-neutral-100 text-neutral-600 border border-neutral-200 px-3 py-1 rounded-md font-medium">
                {task.level}
              </span>
              <span className="text-xs bg-amber-50 text-amber-800 border border-amber-100 px-3 py-1 rounded-md font-semibold">
                {task.style} Formatting
              </span>
              <span className={`text-xs ml-auto font-semibold px-2.5 py-1 rounded-full ${
                task.status === "open" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                task.status === "assigned" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                task.status === "submitted" ? "bg-amber-50 text-amber-700 border border-amber-200 animate-pulse" :
                "bg-neutral-50 text-neutral-500 border border-neutral-200"
              }`}>
                Status: {task.status.toUpperCase()}
              </span>
            </div>

            {/* Title */}
            <h2 className="text-xl sm:text-2xl font-display font-bold text-neutral-900 leading-tight">
              {task.title}
            </h2>

            {/* Quick Stats bar */}
            <div className="grid grid-cols-3 gap-4 border-y border-neutral-100 py-4 text-xs">
              <div className="space-y-1">
                <p className="text-neutral-400 font-bold uppercase tracking-wider">Length</p>
                <p className="text-sm font-semibold text-neutral-800">{task.pages} Pages / {task.words} Words</p>
              </div>
              <div className="space-y-1">
                <p className="text-neutral-400 font-bold uppercase tracking-wider">Deadline</p>
                <p className="text-sm font-semibold text-neutral-800">{formatDate(task.deadline)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-neutral-400 font-bold uppercase tracking-wider">Budget Range</p>
                <p className="text-sm font-semibold text-neutral-800">${task.budgetMin} - ${task.budgetMax} USD</p>
              </div>
            </div>

            {/* General Topic Summary */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Brief</h3>
              <p className="text-sm text-neutral-800 leading-relaxed font-medium">
                {task.topic}
              </p>
            </div>

            {/* Instructions */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Writing Guidelines & Instructions</h3>
              <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-100 text-sm text-neutral-700 leading-relaxed whitespace-pre-wrap font-sans">
                {task.instructions}
              </div>
            </div>

            {/* Client profile */}
            <div className="flex items-center gap-3 border-t border-neutral-100 pt-5">
              <div className="w-10 h-10 rounded-full bg-neutral-100 overflow-hidden shrink-0">
                <User className="w-full h-full text-neutral-400 p-1" />
              </div>
              <div>
                <p className="text-xs text-neutral-400">Posted by Client</p>
                <p className="text-sm font-semibold text-neutral-800">{task.clientName}</p>
              </div>
            </div>

          </div>

          {/* Submissions review block */}
          {task.status !== "open" && (
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-semibold text-neutral-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" /> Paper Assignment details
                </h3>
                <span className="text-xs text-neutral-500">
                  Assigned writer: <strong className="font-semibold text-neutral-800">{task.assignedWriterName}</strong>
                </span>
              </div>

              {task.submittedContent ? (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl flex items-start gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-neutral-700">
                      <p className="font-semibold text-emerald-800">Draft Submitted for Review</p>
                      <p className="mt-1">
                        File name: <strong className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-neutral-200">{task.submittedFileName}</strong>
                      </p>
                      {task.submittedAt && <p className="mt-0.5">Submitted at: {formatDate(task.submittedAt)}</p>}
                    </div>
                  </div>

                  <div className="border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-100 flex justify-between items-center text-xs">
                      <span className="font-semibold text-neutral-700">Submitted Draft Manuscript</span>
                      <button 
                        onClick={() => {
                          const element = document.createElement("a");
                          const file = new Blob([task.submittedContent || ""], {type: "text/plain"});
                          element.href = URL.createObjectURL(file);
                          element.download = task.submittedFileName || "paper.txt";
                          document.body.appendChild(element);
                          element.click();
                          document.body.removeChild(element);
                        }}
                        className="text-amber-700 hover:text-amber-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Manuscript
                      </button>
                    </div>
                    <div className="p-5 max-h-60 overflow-y-auto text-xs text-neutral-800 leading-relaxed font-serif whitespace-pre-wrap bg-neutral-50/40">
                      {task.submittedContent}
                    </div>
                  </div>

                  {currentUser.role === "client" && task.status === "submitted" && (
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={onApprovePaper}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-xs"
                      >
                        Approve & Release Funds (${task.budgetMax})
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-neutral-400">Waiting for writer to submit the completed draft paper.</p>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Interaction Cards */}
        <div className="space-y-6">
          
          {/* Action Panel: Depends on Task Status and User Role */}
          {task.status === "open" ? (
            
            // Writer role can Place Bids
            currentUser.role === "writer" ? (
              myBid ? (
                /* Already bid */
                <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
                  <h3 className="text-sm font-display font-semibold text-neutral-900">Your Active Bid</h3>
                  
                  <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Your Bid Price:</span>
                      <strong className="text-sm text-neutral-900 font-bold">${myBid.amount}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Delivery Speed:</span>
                      <strong className="text-neutral-800 font-medium">{myBid.deliveryTime}</strong>
                    </div>
                    <div className="border-t border-neutral-100 pt-2.5">
                      <span className="text-neutral-400 font-semibold block mb-1">Proposal Pitch:</span>
                      <p className="text-neutral-700 leading-relaxed italic">{myBid.proposal}</p>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                    Bid successfully placed! Waiting for the client to review and assign.
                  </div>
                </div>
              ) : (
                /* Form to Place Bid */
                <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-display font-semibold text-neutral-900">Place Your Bid</h3>
                    <button
                      onClick={onOpenMonicaConsultant}
                      className="text-xs text-amber-700 hover:text-amber-800 font-medium inline-flex items-center gap-1 bg-amber-50 px-2 py-1 rounded"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Chat Monica
                    </button>
                  </div>

                  <form onSubmit={handlePlaceBidSubmit} className="space-y-4">
                    
                    {/* Amount */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                          Bid Amount (USD)
                        </label>
                        <span className="text-xs text-neutral-400">
                          Est. Budget: ${task.budgetMin}-${task.budgetMax}
                        </span>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-neutral-400 text-sm font-medium">$</span>
                        <input
                          type="number"
                          required
                          min={10}
                          value={bidAmount}
                          onChange={(e) => setBidAmount(Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-full bg-neutral-50 text-sm font-medium text-neutral-900 border border-neutral-200 rounded-xl pl-8 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    {/* Delivery time */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">
                        Delivery Speed
                      </label>
                      <input
                        type="text"
                        required
                        value={deliveryTime}
                        onChange={(e) => setDeliveryTime(e.target.value)}
                        placeholder="e.g. 3 days, 12 hours"
                        className="w-full bg-neutral-50 text-sm text-neutral-900 border border-neutral-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    {/* Automated Proposal assistance */}
                    <div className="pt-1.5">
                      <button
                        type="button"
                        onClick={handleAiDraftProposal}
                        disabled={isAiDrafting}
                        className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
                      >
                        {isAiDrafting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Monica is analyzing instructions...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                            Auto-Draft Bid Proposal with Monica AI
                          </>
                        )}
                      </button>
                      {aiDraftError && (
                        <p className="text-[10px] text-red-600 mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {aiDraftError}
                        </p>
                      )}
                    </div>

                    {/* Proposal pitch */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">
                        Pitch / Cover Letter
                      </label>
                      <textarea
                        required
                        rows={5}
                        value={proposal}
                        onChange={(e) => setProposal(e.target.value)}
                        placeholder="Introduce yourself, highlight your expertise in this discipline, and write why you're a perfect match. Try the Monica AI auto-drafter above to see instant premium suggestions!"
                        className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white text-xs text-neutral-800 placeholder-neutral-400 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all resize-none"
                      />
                    </div>

                    {/* Extra AI generated details preview if available */}
                    {aiOutline && (
                      <div className="p-3.5 bg-amber-50/40 border border-amber-100 rounded-xl space-y-2.5 text-[11px] text-neutral-700 max-h-48 overflow-y-auto">
                        <p className="font-semibold text-neutral-900 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-500" /> Monica's Proposed Outlining:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-neutral-600 pl-1">
                          {aiOutline.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                        {aiSources && aiSources.length > 0 && (
                          <>
                            <p className="font-semibold text-neutral-900 pt-1">Recommended Scholarly Fields:</p>
                            <div className="flex flex-wrap gap-1">
                              {aiSources.map((src, i) => (
                                <span key={i} className="bg-white px-2 py-0.5 rounded border border-neutral-200 text-[10px]">
                                  {src}
                                </span>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold rounded-xl text-xs transition-all shadow-xs"
                    >
                      Place Bidding Application
                    </button>

                  </form>
                </div>
              )
            ) : (
              /* Client role: see bids placed on their tasks */
              <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-display font-semibold text-neutral-900 flex items-center justify-between">
                  <span>Applications received</span>
                  <span className="text-xs font-normal text-neutral-400">{taskBids.length} bids</span>
                </h3>

                <div className="space-y-3.5">
                  {taskBids.length === 0 ? (
                    <div className="text-center p-6 border border-dashed border-neutral-200 rounded-xl">
                      <p className="text-xs text-neutral-400">Waiting for writers to place bidding applications.</p>
                      <button
                        onClick={onOpenMonicaConsultant}
                        className="text-[10px] text-amber-700 hover:text-amber-800 font-semibold mt-2 underline"
                      >
                        Let Monica draft sample bids?
                      </button>
                    </div>
                  ) : (
                    taskBids.map((bid) => (
                      <div
                        key={bid.id}
                        className="border border-neutral-100 rounded-xl p-4 bg-neutral-50/50 space-y-3 hover:border-neutral-300 transition-all text-xs"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <img src={INITIAL_USERS.find(u => u.id === bid.writerId)?.avatar} className="w-7 h-7 rounded-full object-cover shrink-0" alt="" />
                            <div>
                              <p className="font-semibold text-neutral-900">{bid.writerName}</p>
                              <p className="text-[10px] text-neutral-400">★ {bid.writerRating} ({bid.writerCompletedCount} orders)</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-neutral-900">${bid.amount}</p>
                            <p className="text-[10px] text-neutral-400">{bid.deliveryTime}</p>
                          </div>
                        </div>

                        <p className="text-neutral-600 italic leading-relaxed line-clamp-3">
                          "{bid.proposal}"
                        </p>

                        <div className="flex justify-end pt-1">
                          <button
                            onClick={() => onAcceptBid(bid)}
                            className="bg-neutral-950 hover:bg-neutral-800 text-white text-[10px] font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Accept & Contract
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )

          ) : (
            
            // Task is assigned/contracted. Show status tracking or Submit section
            task.assignedWriterId === currentUser.id ? (
              // This is the active writer! They can submit the essay draft paper
              task.status === "assigned" && (
                <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
                  <h3 className="text-sm font-display font-semibold text-neutral-900 flex items-center gap-1">
                    <FileText className="w-4 h-4 text-neutral-500" /> Submit Completed Paper
                  </h3>

                  <form onSubmit={handlePaperSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                        File Name (e.g. essay_final.docx)
                      </label>
                      <input
                        type="text"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder={`${task.title.replace(/\s+/g, "_").substring(0, 20)}_Manuscript.docx`}
                        className="w-full bg-neutral-50 text-xs text-neutral-900 border border-neutral-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                        Paper text draft manuscript
                      </label>
                      <textarea
                        required
                        rows={8}
                        value={paperText}
                        onChange={(e) => setPaperText(e.target.value)}
                        placeholder="Type or paste the completed, professional paper manuscript matching all formatting requirements here..."
                        className="w-full bg-neutral-50 hover:bg-neutral-100/50 focus:bg-white text-xs text-neutral-800 placeholder-neutral-400 border border-neutral-200 rounded-xl p-3.5 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all font-serif resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-xs"
                    >
                      Submit Paper Draft for Payment
                    </button>
                  </form>
                </div>
              )
            ) : (
              // Static assigned view
              <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-3.5">
                <h3 className="text-sm font-display font-semibold text-neutral-900">Contract Active</h3>
                <p className="text-xs text-neutral-500">
                  This task was assigned to <strong className="font-semibold text-neutral-800">{task.assignedWriterName}</strong>. 
                </p>
                <div className="p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs text-neutral-600">
                  Total contract budget of <strong>${task.budgetMax}</strong> is held safely in escrow.
                </div>
              </div>
            )

          )}

          {/* Secure Guarantee Box */}
          <div className="p-5 bg-gradient-to-br from-neutral-50 to-amber-50/30 border border-neutral-200 rounded-2xl text-xs text-neutral-600 space-y-2.5">
            <h4 className="font-semibold text-neutral-900 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" /> Monica Escrow Safeguard
            </h4>
            <p className="leading-relaxed">
              Funds are held securely by Monica platform until the client approves the final paper draft. Zero-risk academic contract fulfillment.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
