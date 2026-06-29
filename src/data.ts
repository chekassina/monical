import { WritingTask, TaskBid, UserProfile } from "./types";

export const INITIAL_USERS: UserProfile[] = [
  {
    id: "client-1",
    name: "Dr. Sarah Jenkins",
    role: "client",
    email: "sarah.jenkins@academia.org",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
    rating: 4.9,
    completedCount: 18,
    balance: 450.00
  },
  {
    id: "writer-monica",
    name: "Monica (AI Assistant)",
    role: "writer",
    email: "monica.ai@monicawriters.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
    rating: 5.0,
    completedCount: 142,
    balance: 850.50
  },
  {
    id: "writer-1",
    name: "Alex Rivera",
    role: "writer",
    email: "alex.rivera.write@gmail.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
    rating: 4.8,
    completedCount: 54,
    balance: 320.00
  },
  {
    id: "writer-2",
    name: "Elena Rostova",
    role: "writer",
    email: "elena.r@postgrad.edu",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120",
    rating: 4.95,
    completedCount: 91,
    balance: 1420.00
  }
];

export const INITIAL_TASKS: WritingTask[] = [
  {
    id: "task-1",
    title: "Analyzing Renewable Energy Policies in East Africa",
    topic: "Compare solar and wind grid expansion plans in Kenya vs. Tanzania, reviewing policy frameworks and private financing models.",
    discipline: "Environmental Economics",
    level: "Undergraduate",
    pages: 6,
    words: 1650,
    style: "APA",
    deadline: "2026-07-04T18:00:00Z",
    budgetMin: 90,
    budgetMax: 150,
    instructions: "Requires at least 8 peer-reviewed sources. Focus heavily on feed-in tariffs (FiT) in Kenya and why Tanzania has lagged behind in solar grid integration. Needs to include a comparative summary table. Double-spaced, Times New Roman.",
    clientId: "client-1",
    clientName: "Dr. Sarah Jenkins",
    status: "open",
    assignedWriterId: null,
    assignedWriterName: null,
    submittedContent: null,
    submittedFileName: null,
    submittedAt: null,
    createdAt: "2026-06-27T10:00:00Z"
  },
  {
    id: "task-2",
    title: "Machine Learning for Automated Credit Scoring",
    topic: "A review of gradient boosting algorithms (XGBoost, LightGBM) vs. neural network architectures in estimating defaults.",
    discipline: "Data Science & Finance",
    level: "Master's",
    pages: 10,
    words: 2750,
    style: "IEEE",
    deadline: "2026-07-10T23:59:59Z",
    budgetMin: 200,
    budgetMax: 350,
    instructions: "Must cover feature importance metrics, mathematical formulation of loss functions, and ethical implications of machine learning in consumer credit decisions (bias and fair lending compliance). Style must adhere strictly to IEEE formatting guidelines with proper code block citations.",
    clientId: "client-1",
    clientName: "Dr. Sarah Jenkins",
    status: "assigned",
    assignedWriterId: "writer-2",
    assignedWriterName: "Elena Rostova",
    submittedContent: null,
    submittedFileName: null,
    submittedAt: null,
    createdAt: "2026-06-26T14:30:00Z"
  },
  {
    id: "task-3",
    title: "Psychological Impact of Lockdown on Adolescents",
    topic: "Literature review of adolescent anxiety levels, social isolation, and academic stress during remote schooling.",
    discipline: "Behavioral Psychology",
    level: "College",
    pages: 4,
    words: 1100,
    style: "MLA",
    deadline: "2026-06-25T12:00:00Z",
    budgetMin: 50,
    budgetMax: 80,
    instructions: "Synthesize findings from at least 5 longitudinal studies published in 2021-2023. Look closely at screen-time correlations and parental intervention efficacy. Standard MLA formatting with Works Cited page.",
    clientId: "client-1",
    clientName: "Dr. Sarah Jenkins",
    status: "completed",
    assignedWriterId: "writer-1",
    assignedWriterName: "Alex Rivera",
    submittedContent: "Lockdowns during the COVID-19 pandemic represented a massive, unprecedented disruption to adolescent development. This paper synthesizes peer-reviewed studies tracking psychological metrics including social anxiety, loneliness, and clinical depression in teens aged 12-18. Findings indicate that screen-time surge without physical socialization led to a 32% rise in self-reported anxiety. Parental co-viewing and supportive boundaries were identified as the strongest mitigating factors...",
    submittedFileName: "Psychological_Adolescent_Lockdown_Draft_Final.docx",
    submittedAt: "2026-06-24T16:45:00Z",
    createdAt: "2026-06-23T08:15:00Z"
  },
  {
    id: "task-4",
    title: "Post-Colonial Narrative Structures in Soyinka's Plays",
    topic: "Analyze the hybridization of Yoruba ritualistic mythology and Western tragic structures in Death and the King's Horseman.",
    discipline: "Comparative Literature",
    level: "PhD",
    pages: 12,
    words: 3300,
    style: "Chicago",
    deadline: "2026-07-15T09:00:00Z",
    budgetMin: 300,
    budgetMax: 500,
    instructions: "Deep dive into Soyinka's 'fourth stage' concept of Yoruba metaphysics. Compare the ontological transition with Nietzschean tragedy. Chicage author-date format, footnotes required. Analyze how the colonial district commissioner acts as a thematic catalyst rather than a purely psychological force.",
    clientId: "client-1",
    clientName: "Dr. Sarah Jenkins",
    status: "open",
    assignedWriterId: null,
    assignedWriterName: null,
    submittedContent: null,
    submittedFileName: null,
    submittedAt: null,
    createdAt: "2026-06-28T01:00:00Z"
  }
];

export const INITIAL_BIDS: TaskBid[] = [
  {
    id: "bid-1",
    taskId: "task-1",
    writerId: "writer-2",
    writerName: "Elena Rostova",
    writerRating: 4.95,
    writerCompletedCount: 91,
    amount: 130,
    deliveryTime: "4 days",
    proposal: "Hello Dr. Jenkins! I am Elena, a post-graduate researcher specializing in energy politics. I have previously published papers analyzing regional microgrid feasibility in Uganda and understand the regulatory gridlock surrounding feed-in tariffs in Kenya. I will provide a highly academic, fully documented comparative policy analysis with an custom visual table comparing feed-in tariffs (FiT) side-by-side. Ready to start immediately.",
    createdAt: "2026-06-27T12:40:00Z",
    status: "pending"
  },
  {
    id: "bid-2",
    taskId: "task-1",
    writerId: "writer-1",
    writerName: "Alex Rivera",
    writerRating: 4.8,
    writerCompletedCount: 54,
    amount: 110,
    deliveryTime: "3 days",
    proposal: "As an expert in East African sustainable systems, I am excited to apply for this. I have complete access to the JSTOR and ScienceDirect repositories to source the most modern, 2024 peer-reviewed materials. I can easily deliver 6 impeccable double-spaced pages strictly following APA 7th guidelines, and complete with a pristine comparative matrix. Looking forward to working with you!",
    createdAt: "2026-06-27T14:15:00Z",
    status: "pending"
  }
];
