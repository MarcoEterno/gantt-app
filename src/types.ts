export interface Owner {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  owners: Owner[];
  color: string;
}

export type DragMode = 'move' | 'resize-left' | 'resize-right' | null;
