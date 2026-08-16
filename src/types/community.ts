export type CommunityIdeaStatus =
  | "new"
  | "evaluating"
  | "planned"
  | "in_development"
  | "implemented"
  | "not_planned";

export type CommunityIdeaCategory =
  | "general"
  | "negocios"
  | "servicios"
  | "alojamientos"
  | "promociones"
  | "dashboard"
  | "otro";

export type CommunityIdea = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  description: string;
  category: CommunityIdeaCategory;
  status: CommunityIdeaStatus;
  adminResponse: string | null;
  createdAt: string;
  voteCount: number;
  commentCount: number;
  hasVoted: boolean;
};

export type CommunityComment = {
  id: string;
  ideaId: string;
  authorId: string;
  authorName: string;
  body: string;
  isOfficial: boolean;
  createdAt: string;
};

export type ProductUpdate = {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
};
