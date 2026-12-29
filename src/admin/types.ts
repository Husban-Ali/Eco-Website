export type Role = 'user' | 'farmer' | 'expert' | 'admin'
export type UserStatus = 'active' | 'inactive' | 'blocked'
export type QuestionStatus = 'open' | 'answered' | 'closed'
export type Audience = 'all' | 'farmers' | 'landowners'

export interface LocalizedText {
  en?: string
  ur?: string
}

export interface PageMeta {
  page: number
  limit: number
  total: number
}

export interface Page<T> {
  items: T[]
  meta: PageMeta
}

export interface User {
  id: string
  fullName: string
  name: string
  email?: string
  role: Role
  username: string
  phone: string
  bio: string
  avatar: string
  experience: string
  skills: string[]
  language: string
  followersCount: number
  followingCount: number
  isEmailVerified: boolean
  status: UserStatus
  createdAt: string
  updatedAt: string
}

export interface UserDetail extends User {
  lastLoginAt: string | null
  counts: {
    jobPosts: number
    applications: number
    scans: number
    communityPosts: number
    questions: number
  }
}

export interface AuthPayload {
  user: User
  accessToken: string
  refreshToken: string
}

export interface Stats {
  totals: {
    users: number
    farmers: number
    landowners: number
    experts: number
    admins: number
    blockedUsers: number
    jobPosts: number
    openJobPosts: number
    applications: number
    scans: number
    diseasedScans: number
    communityPosts: number
    comments: number
    conversations: number
    messages: number
    openQuestions: number
  }
  applicationsByStatus: { key: string; count: number }[]
  daily: { date: string; signups: number; scans: number; jobPosts: number }[]
  topDiseases: {
    label: string
    crop: LocalizedText | null
    disease: LocalizedText | null
    count: number
  }[]
  recentUsers: User[]
  model: ModelInsights
}

export interface ModelInsights {
  scans: number
  confident: number
  unsure: number
  healthy: number
  diseased: number
  averageConfidence: number | null
  confidenceBands: { key: string; count: number }[]
  topCrops: { crop: LocalizedText | null; scans: number; diseased: number }[]
}

export interface Announcement {
  id: string
  title: string
  body: string
  audience: Audience
  recipients?: number
  createdBy?: User | null
  createdAt: string
}

export interface Question {
  id: string
  question: string
  status: QuestionStatus
  scanId: string | null
  imageUrl: string | null
  crop: LocalizedText | null
  disease: LocalizedText | null
  confidence: number | null
  answer: string | null
  answeredAt: string | null
  asker?: User
  answeredBy?: User | null
  createdAt: string
  updatedAt: string
}

export interface JobPostRow {
  id: string
  title: string
  description: string
  location: string
  imageUrl: string
  status: string
  applicationsCount: number
  viewsCount: number
  author: User
  createdAt: string
}

export interface CommunityPostRow {
  id: string
  content: string
  images: string[]
  likesCount: number
  commentsCount: number
  author: User
  createdAt: string
}

export interface CommentRow {
  id: string
  text: string
  postId: string
  postExcerpt: string
  author: User
  createdAt: string
}

export interface ScanRow {
  id: string
  imageUrl: string | null
  confident: boolean
  label: string | null
  confidence: number
  healthy: boolean
  crop: LocalizedText | null
  disease: LocalizedText | null
  severity: string | null
  user: User
  createdAt: string
}
