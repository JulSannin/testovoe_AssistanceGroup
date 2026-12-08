export function contactEditDraftKey(id: number) {
  return `contacts:draft:edit:${id}`;
}

export function clearContactEditDraft(id: number) {
  try {
    localStorage.removeItem(contactEditDraftKey(id));
  } catch {
    // Browser storage can be unavailable after a successful deletion.
  }
}
