
export type Category = {
  id: string;
  name: string;
  colorHex: string; 
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  start: string; 
  end: string;
  progress: number;
  categoryId: string; 
};

export type AppData = {
  categories: Category[];
  tasks: Task[];
};
