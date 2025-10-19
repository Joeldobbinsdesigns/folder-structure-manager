"use client";

import { useReducer, useEffect } from "react";
import FolderStructure from "./components/FolderStructure";

interface Folder {
  id: string;
  name: string;
  children: Folder[];
}

interface Backend {
  getTree: () => Promise<Folder[]>;
  renameFolder: (id: string, newName: string) => Promise<void>;
  addFolder: (parentId: string | null, name: string) => Promise<void>;
  removeFolder: (id: string) => Promise<void>;
  moveFolder: (
    folderId: string,
    targetParentId: string | null
  ) => Promise<void>;
}

const mockBackend: Backend = {
  getTree: async () => {
    const tree = localStorage.getItem("folderStructure");
    return tree ? JSON.parse(tree) : initialTree;
  },
  renameFolder: async (id: string, newName: string) => {
    console.log(`Backend: Rename folder ${id} to ${newName}`);
  },
  addFolder: async (parentId: string | null, name: string) => {
    console.log(`Backend: Add folder ${name} under ${parentId || "root"}`);
  },
  removeFolder: async (id: string) => {
    console.log(`Backend: Remove folder ${id}`);
  },
  moveFolder: async (folderId: string, targetParentId: string | null) => {
    console.log(
      `Backend: Move folder ${folderId} to ${targetParentId || "root"}`
    );
  },
};

const initialTree: Folder[] = [
  {
    id: "1",
    name: "Science",
    children: [
      { id: "2", name: "Biology", children: [] },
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
      { id: "10", name: "Geometry", children: [] },
    ],
  },
];

interface State {
  tree: Folder[];
  history: Folder[][];
  historyIndex: number;
}

type Action =
  | { type: "SET_TREE"; payload: Folder[] }
  | { type: "UNDO" }
  | { type: "REDO" };

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "SET_TREE":
      const newHistory = [
        ...state.history.slice(0, state.historyIndex + 1),
        action.payload,
      ];
      return {
        tree: action.payload,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    case "UNDO":
      if (state.historyIndex > 0) {
        return {
          ...state,
          tree: state.history[state.historyIndex - 1],
          historyIndex: state.historyIndex - 1,
        };
      }
      return state;
    case "REDO":
      if (state.historyIndex < state.history.length - 1) {
        return {
          ...state,
          tree: state.history[state.historyIndex + 1],
          historyIndex: state.historyIndex + 1,
        };
      }
      return state;
    default:
      return state;
  }
};

export default function App() {
  const [state, dispatch] = useReducer(reducer, {
    tree: initialTree,
    history: [initialTree],
    historyIndex: 0,
  });

  useEffect(() => {
    mockBackend.getTree().then((tree) => {
      dispatch({ type: "SET_TREE", payload: tree });
    });
  }, []);

  useEffect(() => {
    localStorage.setItem("folderStructure", JSON.stringify(state.tree));
  }, [state.tree]);

  const renameFolder = async (id: string, newName: string) => {
    const updateTree = (folders: Folder[]): Folder[] =>
      folders.map((folder) =>
        folder.id === id
          ? { ...folder, name: newName }
          : { ...folder, children: updateTree(folder.children) }
      );
    dispatch({ type: "SET_TREE", payload: updateTree(state.tree) });
    await mockBackend.renameFolder(id, newName);
  };

  const addFolder = async (parentId: string | null, name: string) => {
    const newFolder: Folder = { id: Date.now().toString(), name, children: [] };
    if (!parentId) {
      dispatch({ type: "SET_TREE", payload: [...state.tree, newFolder] });
    } else {
      const updateTree = (folders: Folder[]): Folder[] =>
        folders.map((folder) =>
          folder.id === parentId
            ? { ...folder, children: [...folder.children, newFolder] }
            : { ...folder, children: updateTree(folder.children) }
        );
      dispatch({ type: "SET_TREE", payload: updateTree(state.tree) });
    }
    await mockBackend.addFolder(parentId, name);
  };

  const removeFolder = async (id: string) => {
    const updateTree = (folders: Folder[]): Folder[] =>
      folders
        .filter((folder) => folder.id !== id)
        .map((folder) => ({
          ...folder,
          children: updateTree(folder.children),
        }));
    dispatch({ type: "SET_TREE", payload: updateTree(state.tree) });
    await mockBackend.removeFolder(id);
  };

  const moveFolder = async (
    folderId: string,
    targetParentId: string | null
  ) => {
    let folderToMove: Folder | null = null;
    const findFolder = (folders: Folder[]): Folder[] =>
      folders.filter((folder) => {
        if (folder.id === folderId) {
          folderToMove = folder;
          return false;
        }
        folder.children = findFolder(folder.children);
        return true;
      });

    const isDescendant = (folder: Folder, targetId: string): boolean =>
      folder.id === targetId ||
      folder.children.some((child) => isDescendant(child, targetId));

    if (
      folderToMove &&
      (folderId === targetParentId ||
        isDescendant(folderToMove, targetParentId || ""))
    ) {
      alert("Cannot move a folder into itself or its descendants.");
      return;
    }

    const updatedTree = findFolder(state.tree);
    if (!folderToMove) return;

    if (!targetParentId) {
      dispatch({ type: "SET_TREE", payload: [...updatedTree, folderToMove] });
    } else {
      const addToTarget = (folders: Folder[]): Folder[] =>
        folders.map((folder) =>
          folder.id === targetParentId
            ? { ...folder, children: [...folder.children, folderToMove!] }
            : { ...folder, children: addToTarget(folder.children) }
        );
      dispatch({ type: "SET_TREE", payload: addToTarget(updatedTree) });
    }
    await mockBackend.moveFolder(folderId, targetParentId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="bg-gray-800 rounded-2xl shadow-xl w-full max-w-3xl p-8 border border-gray-700">
        <h1 className="text-3xl font-bold text-gray-100 text-center mb-8 tracking-tight">
          Folder Structure Manager
        </h1>
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => dispatch({ type: "UNDO" })}
            disabled={state.historyIndex <= 0}
            className="px-6 py-2.5 bg-indigo-700 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Undo
          </button>
          <button
            onClick={() => dispatch({ type: "REDO" })}
            disabled={state.historyIndex >= state.history.length - 1}
            className="px-6 py-2.5 bg-indigo-700 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Redo
          </button>
        </div>
        <div className="border-t border-gray-700 pt-6">
          <FolderStructure
            tree={state.tree}
            onRename={renameFolder}
            onAdd={addFolder}
            onRemove={removeFolder}
            onMove={moveFolder}
          />
        </div>
      </div>
    </div>
  );
}
