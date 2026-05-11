export interface AuthResponse {
  access_token: string
  refresh_token: string
  user_id: string
  role: string
}

export interface Profile {
  id: string
  email: string
  full_name: string
  role: string
  created_at: string
}

export interface Job {
  id: string
  title: string
  department: string
  location: string
  description: string
  status: string
  created_by: string
  created_at: string
}

export interface ScreeningReport {
  score: number
  first_name: string
  last_name: string
  email: string
  key_strengths: string[]
  potential_gaps: string[]
  suggested_interview_questions: string[]
  summary: string
}

export interface CandidateInfo {
  name: string
  email: string
}

export interface Application {
  id: string
  job_id: string
  candidate_id: string
  candidate_info: CandidateInfo | null
  job_description: string
  resume_text: string
  status: string
  screening_report: ScreeningReport | null
  interview_uri: string | null
  offer_envelope_id: string | null
  created_at: string
}

export interface AuditLog {
  id: string
  app_id: string
  action: string
  details: string
  timestamp: string
}

export interface PipelineSummary {
  [status: string]: number
}

export interface HiringVelocityPoint {
  day: string
  count: number
}

export interface AgentEfficiencyPoint {
  stage: string
  avg_minutes: number
}
