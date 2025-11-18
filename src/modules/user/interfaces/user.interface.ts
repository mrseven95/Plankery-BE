export interface IUser {
  _id: string;
  id?: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  trelloId?: string;
  trelloUsername?: string;
  trelloFullName?: string;
  trelloAvatarUrl?: string;
  trelloAccessToken?: string;
}

export interface IUserWithoutPassword {
  _id: string;
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  trelloId?: string;
  trelloUsername?: string;
  trelloFullName?: string;
  trelloAvatarUrl?: string;
  trelloAccessToken?: string;
}
