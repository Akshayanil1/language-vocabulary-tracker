import Dexie from 'dexie';

export const db = new Dexie('LanguageTrackerDB');

db.version(1).stores({
  users: '++id, name, totalMastered',
  sessions: '++id, date, duration', // Note: IndexedDB can store Blobs natively, no need to index audioBlob itself
  vocabulary: '++id, word, definition, exampleSentence, dateAdded, reviewStatus, *tags'
});
