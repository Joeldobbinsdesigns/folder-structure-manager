# Recursive Folder Browser

## Goal

Build a folder browser UI component in React or Javascript.
This should allow users to explore a nested folder structure and perform basic operations on folders.

---

## Requirements

### 1. **Render the folder structure**

- Indentation should reflect folder depth.
- Each folder can be expanded/collapsed.

### 2. **Folder selection**

- Clicking a folder highlights it as the current selection.

### 3. **Actions** (operate on the selected folder)

- **Rename:** Rename the selected folder.
- **Add folder:** Add a new folder under the selected folder or at the root.
- **Remove:** Delete the selected folder and its children.
- **Move:** Move the selected folder and it's children to another folder, Prevent moving into itself or one of its descendants.

_Note: You are free to attempt these in any order you feel is natural to you. However, we recommend you attempt these in the order specified._

---

## Constraints

- Use either pure Javascript or React (TypeScript is optional but recommended).
- Use either pure CSS or Tailwind.
- No external UI component libraries.
- State can be stored in-memory (no backend).
- Folders must be represented as a tree structure (`{ id, name, children }`).
- Implement updates immutably (do not mutate state directly).

---

## Starter Data

```js
const initialTree = [
  {
    id: "1",
    name: "Science",
    children: [
      {
        id: "2",
        name: "Biology",
        children: [],
      },
      {
        id: "3",
        name: "Chemistry",
        children: [
          { id: "4", name: "Atoms", children: [] },
          { id: "5", name: "Chemical Reactions", children: [] },
        ],
      },
    ],
  },
  {
    id: "6",
    name: "Mathematics",
    children: [
      {
        id: "7",
        name: "Algebra",
        children: [
          { id: "8", name: "Complex Numbers", children: [] },
          { id: "9", name: "Linear Equations", children: [] },
        ],
      },
      {
        id: "10",
        name: "Geometry",
        children: [],
      },
    ],
  },
];
```

---

## Deliverables

At the end of the exercise, you should have:

- A working folder browser component.
- Ability to add, rename, remove, and move folders.
- Reasonable styling and usability.
- Clean, well-structured code with meaningful naming.

---

## Stretch Goals (if time permits)

Choose any of the following

- Keyboard navigation (↑/↓ to move, → expand, ← collapse, Enter to select).
- Undo/Redo support.
- Persist the folder structure in `localStorage`.
- Prepare an abstraction for a backend.
- Search box to filter and highlight matching folders.
- Accessibility improvements using ARIA treeview roles.

---

## What We’re Looking For

- **JavaScript/React proficiency**: recursive rendering, event handling, state management.
- **CSS skills**: indentation, hover/focus states, responsive layout.
- **Code hygiene**: immutability, small pure functions, separation of concerns.
- **System design thinking**: how this would scale to large trees, multi-user scenarios, or persistent backends.
