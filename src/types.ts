export type AcademicLevel = "High School" | "College" | "Undergraduate" | "Master's" | "PhD";

export type FormatStyle = "APA" | "MLA" | "Harvard" | "Chicago" | "IEEE" | "Other";

export type TaskStatus = "open" | "assigned" | "submitted" | "completed" | "cancelled";

export type BidStatus = "pending" | "accepted" | "rejected";

export type UserRole = "client" | "writer";

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar: string;
  rating: number;
  completedCount: number;
  balance: number;
}

export interface WritingTask {
  id: string;
  title: string;
  topic: string;
  discipline: string;
  level: AcademicLevel;
  pages: number;
  words: number;
  style: FormatStyle;
  deadline: string;
  budgetMin: number;
  budgetMax: number;
  instructions: string;
  clientId: string;
  clientName: string;
  status: TaskStatus;
  assignedWriterId: string | null;
  assignedWriterName: string | null;
  submittedContent: string | null;
  submittedFileName: string | null;
  submittedAt: string | null;
  createdAt: string;
}

export interface TaskBid {
  id: string;
  taskId: string;
  writerId: string;
  writerName: string;
  writerRating: number;
  writerCompletedCount: number;
  amount: number;
  deliveryTime: string;
  proposal: string;
  createdAt: string;
  status: BidStatus;
  aiOutline?: string[];
  aiSources?: string[];
  aiTips?: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}

export interface TaskDiscussion {
  id: string;
  taskId: string;
  messages: ChatMessage[];
}
