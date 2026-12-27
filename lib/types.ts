export type ProblemStatus = "OPEN" | "SOLVED"
export type VoteType = "CONFIRMATION" | "NON_EXISTENT"

export interface IssueType {
  id: string
  title: string
}

export interface Category {
  id: string
  name: string
  issueTypes: IssueType[]
}

export interface MapProblem {
  id: string
  description: string
  imageUrl: string | null
  latitude: number
  longitude: number
  votesNotExistsCount: number
  issueType: IssueType
}

export interface Problem extends MapProblem {
  status: ProblemStatus
  createdAt: string
}
