export class Note {
  id!: number
  authorId!: number
  name!: string
  description?: string | null
  createdAt!: Date
  updatedAt!: Date
}
