import React, { useState, useRef } from 'react';
import { useOSEngine } from '../store/osEngine';
import {
  Folder, FileText, ChevronRight, ChevronDown,
  Plus, Trash2, Edit2, Save, X, FolderPlus, FilePlus, Home
} from 'lucide-react';

// ── Utility ──────────────────────────────────────────────
function getNodeAtPath(root, pathArray) {
  let node = root;
  for (const seg of pathArray) {
    if (!node.children) return null;
    node = node.children.find(c => c.name === seg);
    if (!node) return null;
  }
  return node;
}

// ── Main Component ───────────────────────────────────────
const FileManager = () => {
  const { fileSystem, createNode, deleteNode, renameNode, updateFileContent } = useOSEngine();

  // [ selectedPath ] is the path to the node's *parent*, plus name at end
  const [selectedPath, setSelectedPath] = useState([]); // path to parent dir
  const [selectedName, setSelectedName] = useState(null);
  const [editingContent, setEditingContent] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createType, setCreateType] = useState('file');
  const [createName, setCreateName] = useState('');

  const selectedNode = selectedName
    ? getNodeAtPath(fileSystem, [...selectedPath, selectedName])
    : null;

  const breadcrumb = ['root', ...selectedPath, ...(selectedName ? [selectedName] : [])];

  // ── Select ──────────────────────────────
  const handleSelect = (parentPath, name) => {
    setSelectedPath(parentPath);
    setSelectedName(name);
    setEditingContent(false);
    setDraftContent('');
  };

  // ── Create ──────────────────────────────
  const handleCreate = () => {
    if (!createName.trim()) return;
    // Create inside selectedNode if it's a dir, otherwise in its parent
    let targetPath;
    if (selectedNode && selectedNode.type === 'dir') {
      targetPath = [...selectedPath, selectedName];
    } else {
      targetPath = selectedPath;
    }
    createNode(targetPath, createName.trim(), createType);
    setShowCreateModal(false);
    setCreateName('');
  };

  // ── Delete ──────────────────────────────
  const handleDelete = () => {
    if (!selectedName) return;
    deleteNode(selectedPath, selectedName);
    setSelectedName(null);
    setEditingContent(false);
  };

  // ── Edit content ─────────────────────────
  const handleStartEdit = () => {
    setDraftContent(selectedNode?.content || '');
    setEditingContent(true);
  };

  const handleSaveContent = () => {
    updateFileContent(selectedPath, selectedName, draftContent);
    setEditingContent(false);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem', height: '100%' }}>

      {/* ── Left sidebar tree ────────────────── */}
      <div className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '600' }}>Directory</h3>
          <button
            className="glass-button"
            style={{ padding: '0.3rem 0.6rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            onClick={() => setShowCreateModal(true)}
            title="New file or folder"
          >
            <Plus size={14} /> New
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {fileSystem.children?.map(child => (
            <TreeNode
              key={child.name}
              node={child}
              parentPath={[]}
              selectedPath={selectedPath}
              selectedName={selectedName}
              onSelect={handleSelect}
              depth={0}
            />
          ))}
        </div>
      </div>

      {/* ── Right detail panel ───────────────── */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <Home size={13} />
          {breadcrumb.map((seg, i) => (
            <React.Fragment key={i}>
              {i > 0 && <ChevronRight size={12} style={{ opacity: 0.4 }} />}
              <span style={{ color: i === breadcrumb.length - 1 ? 'var(--text-primary)' : 'inherit' }}>{seg}</span>
            </React.Fragment>
          ))}
        </div>

        {selectedNode ? (
          <div className="animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '12px',
                  background: 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1px solid var(--glass-border)',
                  flexShrink: 0
                }}>
                  {selectedNode.type === 'dir'
                    ? <Folder size={28} color="var(--primary-accent)" />
                    : <FileText size={28} color="var(--tertiary-accent)" />}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '0.2rem' }}>{selectedNode.name}</h2>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', gap: '1rem' }}>
                    <span>{selectedNode.type === 'dir' ? 'Directory' : 'File'}</span>
                    {selectedNode.size && <span>{selectedNode.size}</span>}
                    {selectedNode.type === 'dir' && <span>{selectedNode.children?.length || 0} items</span>}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {selectedNode.type === 'file' && !editingContent && (
                  <button className="glass-button" onClick={handleStartEdit} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Edit2 size={14} /> Edit
                  </button>
                )}
                {editingContent && (
                  <>
                    <button className="glass-button" onClick={handleSaveContent} style={{ color: 'var(--state-running)', borderColor: 'rgba(16,185,129,0.4)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Save size={14} /> Save
                    </button>
                    <button className="glass-button" onClick={() => setEditingContent(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <X size={14} /> Cancel
                    </button>
                  </>
                )}
                <button
                  className="glass-button"
                  onClick={handleDelete}
                  style={{ color: 'var(--state-terminated)', borderColor: 'rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>

            {/* Content area */}
            <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '1rem', border: '1px solid rgba(255,255,255,0.05)', overflowY: 'auto' }}>
              {selectedNode.type === 'file' ? (
                editingContent ? (
                  <textarea
                    autoFocus
                    value={draftContent}
                    onChange={e => setDraftContent(e.target.value)}
                    style={{
                      width: '100%', height: '100%', minHeight: '200px',
                      background: 'transparent', border: 'none', outline: 'none',
                      fontFamily: 'monospace', fontSize: '0.9rem',
                      color: 'var(--text-primary)', resize: 'none', lineHeight: 1.6
                    }}
                  />
                ) : (
                  <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    {selectedNode.content || '// Empty file — click Edit to add content'}
                  </pre>
                )
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '0.75rem' }}>
                  {selectedNode.children?.length > 0 ? selectedNode.children.map(child => (
                    <button
                      key={child.name}
                      className="glass-button"
                      style={{ textAlign: 'center', padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}
                      onClick={() => handleSelect([...selectedPath, selectedName], child.name)}
                    >
                      {child.type === 'dir'
                        ? <Folder size={28} color="rgba(99,102,241,0.8)" />
                        : <FileText size={28} color="rgba(6,182,212,0.8)" />}
                      <span style={{ fontSize: '0.72rem', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '80px', display: 'block' }}>
                        {child.name}
                      </span>
                    </button>
                  )) : (
                    <div style={{ gridColumn: '1/-1', color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 1rem' }}>
                      Directory is empty
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '1rem' }}>
            <Folder size={64} style={{ opacity: 0.1 }} />
            <p>Select a file or directory</p>
          </div>
        )}
      </div>

      {/* ── Create modal ─────────────────────── */}
      {showCreateModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ padding: '2rem', minWidth: '340px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Create New</h3>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                className="glass-button"
                onClick={() => setCreateType('file')}
                style={{
                  flex: 1, flexDirection: 'column', padding: '1rem', gap: '0.5rem',
                  display: 'flex', alignItems: 'center',
                  background: createType === 'file' ? 'rgba(99,102,241,0.2)' : undefined,
                  borderColor: createType === 'file' ? 'var(--primary-accent)' : undefined,
                }}
              >
                <FilePlus size={20} color={createType === 'file' ? 'var(--primary-accent)' : undefined} />
                <span style={{ fontSize: '0.8rem' }}>File</span>
              </button>
              <button
                className="glass-button"
                onClick={() => setCreateType('dir')}
                style={{
                  flex: 1, flexDirection: 'column', padding: '1rem', gap: '0.5rem',
                  display: 'flex', alignItems: 'center',
                  background: createType === 'dir' ? 'rgba(99,102,241,0.2)' : undefined,
                  borderColor: createType === 'dir' ? 'var(--primary-accent)' : undefined,
                }}
              >
                <FolderPlus size={20} color={createType === 'dir' ? 'var(--primary-accent)' : undefined} />
                <span style={{ fontSize: '0.8rem' }}>Folder</span>
              </button>
            </div>

            <input
              autoFocus
              placeholder={createType === 'file' ? 'filename.txt' : 'folder-name'}
              value={createName}
              onChange={e => setCreateName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setShowCreateModal(false); }}
              style={{
                background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)',
                borderRadius: '8px', padding: '0.65rem 0.85rem', color: 'var(--text-primary)',
                fontSize: '0.9rem', outline: 'none', width: '100%',
              }}
            />

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="glass-button" onClick={() => { setShowCreateModal(false); setCreateName(''); }}>
                Cancel
              </button>
              <button
                className="glass-button"
                onClick={handleCreate}
                disabled={!createName.trim()}
                style={{ background: 'rgba(99,102,241,0.2)', borderColor: 'var(--primary-accent)', color: 'var(--text-primary)' }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Tree Node ─────────────────────────────────────────────
const TreeNode = ({ node, parentPath, selectedPath, selectedName, onSelect, depth }) => {
  const [expanded, setExpanded] = useState(depth < 1);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const { renameNode } = useOSEngine();
  const inputRef = useRef(null);

  const isDir = node.type === 'dir';
  const currentPath = [...parentPath, node.name];
  const isSelected = selectedName === node.name &&
    JSON.stringify(selectedPath) === JSON.stringify(parentPath);

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(parentPath, node.name);
    if (isDir) setExpanded(ex => !ex);
  };

  const handleDoubleClick = (e) => {
    e.stopPropagation();
    setRenameDraft(node.name);
    setRenaming(true);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const commitRename = () => {
    const trimmed = renameDraft.trim();
    if (trimmed && trimmed !== node.name) {
      renameNode(parentPath, node.name, trimmed);
    }
    setRenaming(false);
  };

  return (
    <div style={{ userSelect: 'none' }}>
      <div
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          paddingLeft: `${depth * 1.1 + 0.5}rem`, paddingRight: '0.5rem',
          paddingTop: '0.4rem', paddingBottom: '0.4rem',
          borderRadius: '6px', cursor: 'pointer',
          background: isSelected ? 'rgba(99,102,241,0.2)' : 'transparent',
          color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
          transition: 'all 0.1s',
        }}
        title="Double-click to rename"
      >
        <div style={{ width: '16px', display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
          {isDir
            ? (expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />)
            : null}
        </div>

        {isDir
          ? <Folder size={15} color={isSelected ? 'var(--primary-accent)' : 'rgba(99,102,241,0.6)'} style={{ flexShrink: 0 }} />
          : <FileText size={15} color={isSelected ? 'var(--tertiary-accent)' : undefined} style={{ flexShrink: 0 }} />}

        {renaming ? (
          <input
            ref={inputRef}
            value={renameDraft}
            onChange={e => setRenameDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenaming(false); }}
            onClick={e => e.stopPropagation()}
            style={{
              background: 'rgba(255,255,255,0.1)', border: '1px solid var(--primary-accent)',
              borderRadius: '4px', color: 'var(--text-primary)', fontSize: '0.8rem',
              padding: '0.1rem 0.3rem', outline: 'none', width: '120px',
            }}
          />
        ) : (
          <span style={{ fontSize: '0.83rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {node.name}
          </span>
        )}
      </div>

      {isDir && expanded && node.children && (
        <div>
          {node.children.map(child => (
            <TreeNode
              key={child.name}
              node={child}
              parentPath={currentPath}
              selectedPath={selectedPath}
              selectedName={selectedName}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
          {node.children.length === 0 && (
            <div style={{ paddingLeft: `${(depth + 1) * 1.1 + 0.5}rem`, fontSize: '0.75rem', color: 'var(--text-muted)', padding: '0.3rem 1rem' }}>
              empty
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileManager;
