import { useState } from 'react';
import type { Task, Owner } from '../types';
import { formatDateISO, parseDateISO, getColor, getOwnerInitials } from '../utils';
import './TaskModal.css';

interface Props {
  task: Task | null;
  owners: Owner[];
  onSave: (task: any) => void;
  onDelete?: () => void;
  onClose: () => void;
  onAddOwner: (name: string) => Owner;
}

export default function TaskModal({
  task,
  owners,
  onSave,
  onDelete,
  onClose,
  onAddOwner,
}: Props) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [startDate, setStartDate] = useState(
    task ? formatDateISO(task.startDate) : formatDateISO(new Date()),
  );
  const [endDate, setEndDate] = useState(
    task ? formatDateISO(task.endDate) : formatDateISO(new Date(Date.now() + 4 * 86400000)),
  );
  const [selectedOwners, setSelectedOwners] = useState<Owner[]>(task?.owners ?? []);
  const [color, setColor] = useState(task?.color ?? getColor(Math.floor(Math.random() * 10)));
  const [newOwnerName, setNewOwnerName] = useState('');

  const COLORS = [
    '#4F86F7', '#FF6B6B', '#51CF66', '#FCC419', '#CC5DE8',
    '#20C997', '#FF922B', '#339AF0', '#F06595', '#94D82D',
  ];

  const toggleOwner = (owner: Owner) => {
    setSelectedOwners((prev) =>
      prev.some((o) => o.id === owner.id)
        ? prev.filter((o) => o.id !== owner.id)
        : [...prev, owner],
    );
  };

  const handleAddOwner = () => {
    if (!newOwnerName.trim()) return;
    const owner = onAddOwner(newOwnerName.trim());
    setSelectedOwners((prev) => [...prev, owner]);
    setNewOwnerName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const data = {
      ...(task ? { id: task.id } : {}),
      title: title.trim(),
      startDate: parseDateISO(startDate),
      endDate: parseDateISO(endDate),
      owners: selectedOwners,
      color,
    };
    onSave(data);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task name..."
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Color</label>
            <div className="color-picker">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${c === color ? 'active' : ''}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Owners</label>
            <div className="owner-list">
              {owners.map((owner) => {
                const selected = selectedOwners.some((o) => o.id === owner.id);
                return (
                  <button
                    key={owner.id}
                    type="button"
                    className={`owner-chip ${selected ? 'selected' : ''}`}
                    onClick={() => toggleOwner(owner)}
                  >
                    <span
                      className="owner-chip-avatar"
                      style={{ backgroundColor: owner.color }}
                    >
                      {getOwnerInitials(owner.name)}
                    </span>
                    {owner.name}
                  </button>
                );
              })}
            </div>
            <div className="add-owner-row">
              <input
                type="text"
                value={newOwnerName}
                onChange={(e) => setNewOwnerName(e.target.value)}
                placeholder="Add new owner..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOwner();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-small"
                onClick={handleAddOwner}
              >
                Add
              </button>
            </div>
          </div>

          <div className="modal-footer">
            {onDelete && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={onDelete}
              >
                Delete
              </button>
            )}
            <div className="modal-footer-right">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {task ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
