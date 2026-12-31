import { randomUUID } from 'node:crypto';

const FOLDER = 'project-documents';

// Where a new document is stored. The file's own name is never part of the key,
// so two uploads can't overwrite each other, whoever sends them.
export function newDocumentKey(userId: string): string {
  return `${FOLDER}/${userId}/${randomUUID()}.pdf`;
}

// Where an existing document is stored, read back from its row. Documents saved
// before keys were unique are stored under their bare file name.
export function documentKey(document: {
  fileUrl: string;
  name: string;
}): string {
  const start = document.fileUrl.indexOf(`/${FOLDER}/`);
  return start === -1 ? document.name : document.fileUrl.slice(start + 1);
}
