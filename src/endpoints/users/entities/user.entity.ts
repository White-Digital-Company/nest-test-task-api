import type { Role } from '../../../common/enums/roles'

export class User {
  id!: number
  username!: string
  email!: string
  role!: Role
  blocked!: boolean
  createdAt!: Date
  updatedAt!: Date
}
