export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string; // date ISO
}

// Ce qu'on peut exposer aux écrans : jamais le hash ni le sel.
export type PublicUser = Omit<User, 'passwordHash' | 'salt'>;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export type LoginInput = Pick<RegisterInput, 'email' | 'password'>;
