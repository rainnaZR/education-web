export interface LoginParams {
  username: string;
  password: string;
}

export interface UserInfo {
  id: string | number;
  name: string;
  avatar?: string;
  roles: string[];
}

export interface LoginResult {
  token: string;
  user: UserInfo;
}
