import { useState, useCallback } from 'react';
import type { Task, Owner } from './types';
import { addDays, startOfDay, generateId, getColor } from './utils';
import GanttChart from './components/GanttChart';
import TaskModal from './components/TaskModal';
import './App.css';

const DEFAULT_OWNERS: Owner[] = [
  { id: '1', name: 'Alice Johnson', color: '#4F86F7' },
  { id: '2', name: 'Bob Smith', color: '#FF6B6B' },
  { id: '3', name: 'Carol White', color: '#51CF66' },
  { id: '4', name: 'Dave Brown', color: '#FCC419' },
];

const today = startOfDay(new Date());

const INITIAL_TASKS: Task[] = [
  {
    id: generateId(),
    title: 'Project Planning',
    startDate: today,
    endDate: addDays(today, 4),
    owners: [DEFAULT_OWNERS[0]],
    color: '#4F86F7',
  },
  {
    id: generateId(),
    title: 'Design Phase',
    startDate: addDays(today, 3),
    endDate: addDays(today, 8),
    owners: [DEFAULT_OWNERS[1], DEFAULT_OWNERS[2]],
    color: '#FF6B6B',
  },
  {
    id: generateId(),
    title: 'Development Sprint 1',
    startDate: addDays(today, 7),
    endDate: addDays(today, 14),
    owners: [DEFAULT_OWNERS[0], DEFAULT_OWNERS[3]],
    color: '#51CF66',
  },
  {
    id: generateId(),
    title: 'Testing & QA',
    startDate: addDays(today, 13),
    endDate: addDays(today, 18),
    owners: [DEFAULT_OWNERS[2]],
    color: '#FCC419',
  },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [owners, setOwners] = useState<Owner[]>(DEFAULT_OWNERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleUpdateTask = useCallback((updated: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }, []);

  const handleAddTask = useCallback(
    (task: Omit<Task, 'id'>) => {
      const newTask: Task = { ...task, id: generateId() };
      setTasks((prev) => [...prev, newTask]);
      setModalOpen(false);
      setEditingTask(null);
    },
    [],
  );

  const handleEditTask = useCallback(
    (task: Task) => {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
      setModalOpen(false);
      setEditingTask(null);
    },
    [],
  );

  const handleDeleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setModalOpen(false);
    setEditingTask(null);
  }, []);

  const handleAddOwner = useCallback((name: string) => {
    const newOwner: Owner = {
      id: generateId(),
      name,
      color: getColor(Math.floor(Math.random() * 10)),
    };
    setOwners((prev) => [...prev, newOwner]);
    return newOwner;
  }, []);

  const openEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>Gantt Chart</h1>
          <span className="task-count">{tasks.length} tasks</span>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        >
          <span className="btn-icon">+</span> New Task
        </button>
      </header>
      <main className="app-main">
        <GanttChart
          tasks={tasks}
          onUpdateTask={handleUpdateTask}
          onClickTask={openEdit}
        />
      </main>
      {modalOpen && (
        <TaskModal
          task={editingTask}
          owners={owners}
          onSave={editingTask ? handleEditTask : handleAddTask}
          onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : undefined}
          onClose={() => {
            setModalOpen(false);
            setEditingTask(null);
          }}
          onAddOwner={handleAddOwner}
        />
      )}
    </div>
  );
}
