import Dexie, { Table } from 'dexie';
import { Page } from '../types';

interface FormData {
  id: string;
  data: Page[];
  updatedAt: number;
}

class FormBuilderDB extends Dexie {
  forms!: Table<FormData>;

  constructor() {
    super('FormBuilderDB');
    this.version(1).stores({
      forms: 'id'
    });
  }
}

const db = new FormBuilderDB();

export const saveForm = async (formData: Page[]): Promise<void> => {
  await db.forms.put({ id: 'current-form', data: formData, updatedAt: Date.now() });
};

export const loadForm = async (): Promise<Page[] | null> => {
  const result = await db.forms.get('current-form');
  return result?.data || null;
};

export default db;
