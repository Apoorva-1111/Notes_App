const noteForm = document.getElementById('noteForm');
const noteDate = document.getElementById('noteDate');
const noteText = document.getElementById('noteText');
const notesList = document.getElementById('notesList');
const filterDate = document.getElementById('filterDate');
const applyFilter = document.getElementById('applyFilter');
const clearFilter = document.getElementById('clearFilter');
const storageKey = 'dailyNotesApp.notes';

function loadNotes() {
  const stored = localStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : [];
}

function saveNotes(notes) {
  localStorage.setItem(storageKey, JSON.stringify(notes));
}

function formatDate(value) {
  if (!value) return 'No date';
  const date = new Date(value);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function deleteNote(id) {
  const proceed = window.confirm('Are you sure you want to delete this note?');
  if (!proceed) return;

  const notes = loadNotes().filter(note => note.id !== id);
  saveNotes(notes);
  renderNotes();
}

function renderNotes() {
  const notes = loadNotes();
  const selectedDate = filterDate.value;
  const filteredNotes = selectedDate ? notes.filter(note => note.date === selectedDate) : notes;

  notesList.innerHTML = '';

  if (!filteredNotes.length) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'note-empty';
    emptyCard.textContent = selectedDate
      ? 'No notes found for that date. Try another date or clear the filter.'
      : 'No notes yet. Add a note using the form above.';
    notesList.appendChild(emptyCard);
    return;
  }

  filteredNotes.forEach(note => {
    const noteItem = document.createElement('article');
    noteItem.className = 'note-item';
    noteItem.classList.add(`note-color-${note.colorIndex ?? 0}`);

    const noteHeader = document.createElement('div');
    noteHeader.className = 'note-item-meta';

    const title = document.createElement('strong');
    title.textContent = formatDate(note.date);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'note-delete';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => deleteNote(note.id));

    noteHeader.appendChild(title);
    noteHeader.appendChild(deleteButton);

    const body = document.createElement('p');
    body.textContent = note.text;

    noteItem.appendChild(noteHeader);
    noteItem.appendChild(body);
    notesList.appendChild(noteItem);
  });
}

noteForm.addEventListener('submit', event => {
  event.preventDefault();
  const dateValue = noteDate.value;
  const textValue = noteText.value.trim();

  if (!dateValue || !textValue) {
    return;
  }

  const notes = loadNotes();
  notes.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    date: dateValue,
    text: textValue,
    colorIndex: Math.floor(Math.random() * 5)
  });
  saveNotes(notes);
  renderNotes();

  noteForm.reset();
  noteDate.focus();
});

applyFilter.addEventListener('click', () => {
  renderNotes();
});

clearFilter.addEventListener('click', () => {
  filterDate.value = '';
  renderNotes();
});

document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().slice(0, 10);
  noteDate.value = today;
  renderNotes();
});
