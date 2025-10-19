"use client";

import { useState, useRef, useEffect } from "react";

interface Folder {
  id: string;
  name: string;
  children: Folder[];
}

interface Props {
  tree: Folder[];
  onRename: (id: string, newName: string) => void;
  onAdd: (parentId: string | null, name: string) => void;
  onRemove: (id: string) => void;
  onMove: (folderId: string, targetParentId: string | null) => void;
}

export default function FolderStructure({
  tree,
  onRename,
  onAdd,
  onRemove,
  onMove,
}: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [renameModal, setRenameModal] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [addModal, setAddModal] = useState<{ parentId: string | null } | null>(
    null
  );
  const [moveModal, setMoveModal] = useState<{ folderId: string } | null>(null);
  const [newName, setNewName] = useState("");
  const [targetParentId, setTargetParentId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const flattenTree = (folders: Folder[]): Folder[] => {
    let flat: Folder[] = [];
    folders.forEach((folder) => {
      flat.push(folder);
      flat = flat.concat(flattenTree(folder.children));
    });
    return flat;
  };

  const searchTree = (folders: Folder[], searchTerm: string): Folder[] => {
    const lowerSearch = searchTerm.toLowerCase();
    return folders
      .map((folder) => ({
        ...folder,
        children: searchTree(folder.children, searchTerm),
      }))
      .filter((folder) => {
        const matches = folder.name.toLowerCase().includes(lowerSearch);
        const hasMatchingChildren = folder.children.length > 0;
        return matches || hasMatchingChildren;
      });
  };

  const flatTree = flattenTree(tree);
  const filteredTree = search ? searchTree(tree, search) : tree;

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  useEffect(() => {
    const keyDown = (e: KeyboardEvent) => {
      if (!focusedId) {
        if (
          flatTree.length > 0 &&
          (e.key === "ArrowUp" || e.key === "ArrowDown")
        ) {
          setFocusedId(flatTree[0].id);
        }
        return;
      }

      const selectedFolderIndex = flatTree.findIndex(
        (folder) => folder.id === focusedId
      );
      if (selectedFolderIndex === -1) return;

      switch (e.key) {
        case "ArrowUp":
          if (selectedFolderIndex > 0)
            setFocusedId(flatTree[selectedFolderIndex - 1].id);
          break;
        case "ArrowDown":
          if (selectedFolderIndex < flatTree.length - 1)
            setFocusedId(flatTree[selectedFolderIndex + 1].id);
          break;
        case "ArrowRight":
          toggleExpand(focusedId);
          break;
        case "ArrowLeft":
          toggleExpand(focusedId);
          break;
        case "Enter":
          const folder = flatTree.find((f) => f.id === focusedId);
          if (folder) setRenameModal({ id: folder.id, name: folder.name });
          break;
      }
    };

    document.addEventListener("keydown", keyDown);
    return () => document.removeEventListener("keydown", keyDown);
  }, [focusedId, flatTree]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const rename = () => {
    if (renameModal && newName.trim()) {
      onRename(renameModal.id, newName.trim());
      setRenameModal(null);
      setNewName("");
    }
  };

  const add = () => {
    if (addModal && newName.trim()) {
      onAdd(addModal.parentId, newName.trim());
      setAddModal(null);
      setNewName("");
    }
  };

  const move = () => {
    if (moveModal) {
      onMove(moveModal.folderId, targetParentId);
      setMoveModal(null);
      setTargetParentId(null);
    }
  };

  const clearSearch = () => {
    setSearch("");
    inputRef.current?.focus();
  };

  const renderFolder = (folder: Folder, level: number = 0) => (
    <li
      key={folder.id}
      role="treeitem"
      aria-expanded={expanded.has(folder.id) && folder.children.length > 0}
      aria-level={level + 1}
      aria-selected={focusedId === folder.id}
      className={`ml-${
        level * 4
      } py-2 px-4 rounded-lg transition-colors duration-200 ${
        focusedId === folder.id ? "bg-indigo-900" : ""
      }`}
      tabIndex={focusedId === folder.id ? 0 : -1}
      onFocus={() => setFocusedId(folder.id)}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => toggleExpand(folder.id)}
          className="text-gray-400 hover:text-indigo-400 transition-colors duration-150"
          disabled={folder.children.length === 0}
          aria-label={
            expanded.has(folder.id)
              ? `Collapse ${folder.name}`
              : `Expand ${folder.name}`
          }
        >
          {folder.children.length > 0 && (
            <span className="text-sm">
              {expanded.has(folder.id) ? (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}
            </span>
          )}
        </button>
        <span className="text-gray-100 font-medium">{folder.name}</span>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setRenameModal({ id: folder.id, name: folder.name })}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium hover:underline transition-colors duration-150"
            aria-label={`Rename ${folder.name}`}
          >
            Rename
          </button>
          <button
            onClick={() => setAddModal({ parentId: folder.id })}
            className="text-green-400 hover:text-green-300 text-sm font-medium hover:underline transition-colors duration-150"
            aria-label={`Add folder under ${folder.name}`}
          >
            Add
          </button>
          <button
            onClick={() => onRemove(folder.id)}
            className="text-red-400 hover:text-red-300 text-sm font-medium hover:underline transition-colors duration-150"
            aria-label={`Delete ${folder.name}`}
          >
            Delete
          </button>
          <button
            onClick={() => setMoveModal({ folderId: folder.id })}
            className="text-purple-400 hover:text-purple-300 text-sm font-medium hover:underline transition-colors duration-150"
            aria-label={`Move ${folder.name}`}
          >
            Move
          </button>
        </div>
      </div>
      {expanded.has(folder.id) && folder.children.length > 0 && (
        <ul role="group" className="mt-2">
          {folder.children.map((child) => renderFolder(child, level + 1))}
        </ul>
      )}
    </li>
  );

  return (
    <div
      role="tree"
      tabIndex={0}
      ref={treeRef}
      aria-label="Folder structure"
      className="space-y-4"
    >
      {/* Search Box */}
      <div className="mb-4 relative">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          className="w-full px-4 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all duration-200 bg-gray-700 text-gray-100 placeholder-gray-400 pr-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search"
        />
        {search && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-indigo-400 transition-colors duration-150"
            aria-label="Clear search"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Add folder */}
      <button
        onClick={() => setAddModal({ parentId: null })}
        className="w-full px-4 py-2.5 bg-indigo-700 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
        aria-label="Add folder to root"
      >
        Add Folder
      </button>

      {/* Folder structure */}
      <ul role="group" className="space-y-2">
        {filteredTree.map((folder) => renderFolder(folder))}
      </ul>

      {/* Rename Modal */}
      {renameModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div
            className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-md border border-gray-700"
            role="dialog"
            aria-label="Rename folder"
          >
            <h2 className="text-xl font-semibold text-gray-100 mb-4">
              Rename Folder
            </h2>
            <input
              type="text"
              className="w-full px-4 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all duration-200 bg-gray-700 text-gray-100"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={renameModal.name}
              aria-label="New folder name"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={rename}
                className="flex-1 px-4 py-2.5 bg-indigo-700 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
                aria-label="Save new name"
              >
                Save
              </button>
              <button
                onClick={() => setRenameModal(null)}
                className="flex-1 px-4 py-2.5 bg-gray-600 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
                aria-label="Cancel rename"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {addModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div
            className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-md border border-gray-700"
            role="dialog"
            aria-label="Add folder"
          >
            <h2 className="text-xl font-semibold text-gray-100 mb-4">
              Add Folder {addModal.parentId ? "Under" : "to Root"}
            </h2>
            <input
              type="text"
              className="w-full px-4 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all duration-200 bg-gray-700 text-gray-100"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Folder name"
              aria-label="New folder name"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={add}
                className="flex-1 px-4 py-2.5 bg-indigo-700 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
                aria-label="Add folder"
              >
                Add
              </button>
              <button
                onClick={() => setAddModal(null)}
                className="flex-1 px-4 py-2.5 bg-gray-600 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
                aria-label="Cancel add"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Modal */}
      {moveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div
            className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-md border border-gray-700"
            role="dialog"
            aria-label="Move folder"
          >
            <h2 className="text-xl font-semibold text-gray-100 mb-4">
              Move Folder
            </h2>
            <select
              className="w-full px-4 py-2.5 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all duration-200 bg-gray-700 text-gray-100"
              value={targetParentId || ""}
              onChange={(e) => setTargetParentId(e.target.value || null)}
              aria-label="Select target folder"
            >
              <option value="">Root</option>
              {tree.map((folder) => (
                <option
                  key={folder.id}
                  value={folder.id}
                  disabled={folder.id === moveModal.folderId}
                >
                  {folder.name}
                </option>
              ))}
            </select>
            <div className="flex gap-3 mt-4">
              <button
                onClick={move}
                className="flex-1 px-4 py-2.5 bg-indigo-700 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
                aria-label="Move folder"
              >
                Move
              </button>
              <button
                onClick={() => setMoveModal(null)}
                className="flex-1 px-4 py-2.5 bg-gray-600 text-gray-100 font-medium rounded-lg shadow-sm hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200"
                aria-label="Cancel move"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
