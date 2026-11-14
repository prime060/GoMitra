import Dexie, { Table } from 'dexie';
import { Cow, HealthRecord, Reminder, BookChunk } from '../types';

export interface OfflineAction {
  id?: number;
  table: string;
  action: 'insert' | 'update' | 'delete';
  payload: any;
  createdAt: string;
  status: 'pending' | 'synced' | 'failed';
}

export class GoMitraOfflineDB extends Dexie {
  cows!: Table<Cow, string>;
  healthRecords!: Table<HealthRecord, string>;
  reminders!: Table<Reminder, string>;
  cachedRemedies!: Table<BookChunk, string>;
  offlineQueue!: Table<OfflineAction, number>;

  constructor() {
    super('GoMitraOfflineDB');
    this.version(1).stores({
      cows: 'id, owner_id, tag_number, name, species',
      healthRecords: 'id, cow_id, incident_date',
      reminders: 'id, user_id, cow_id, due_date, is_completed',
      cachedRemedies: 'id, chapter_id, section_title, page_number',
      offlineQueue: '++id, table, action, status, createdAt'
    });
  }
}

export const offlineDB = new GoMitraOfflineDB();
