export interface BranchPayload {
  code: string;
  name: string;
  address: string;
  isActive?: boolean;
}

export interface RoomPayload {
  name: string;
  capacity: number;
  isActive?: boolean;
}

export interface BranchData {
  id: string;
  code: string;
  name: string;
  address?: string;
  isActive: boolean;
}

export interface RoomData {
  id: string;
  name: string;
  capacity: number;
  isActive: boolean;
}
