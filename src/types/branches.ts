export interface Branch {
  id: string;
  code: string;
  name: string;
  address?: string;
  isActive: boolean;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  isActive: boolean;
}
