import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import type { Task } from '../types';

type DragMode = 'move' | 'resize-left' | 'resize-right' | null;
import { addDays, diffDays, startOfDay, formatDate, getOwnerInitials } from '../utils';
import './GanttChart.css';

interface Props {
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
  onClickTask: (task: Task) => void;
}

const DAY_WIDTH = 48;
const ROW_HEIGHT = 52;
const HEADER_HEIGHT = 60;
const RESIZE_HANDLE_WIDTH = 8;

export default function GanttChart({ tasks, onUpdateTask, onClickTask }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    task: Task;
    mode: DragMode;
    startX: number;
    origStart: Date;
    origEnd: Date;
    moved: boolean;
  } | null>(null);

  const [dragState, setDragState] = useState<{
    taskId: string;
    tempStart: Date;
    tempEnd: Date;
  } | null>(null);

  const { timelineStart, totalDays } = useMemo(() => {
    if (tasks.length === 0) {
      const s = addDays(startOfDay(new Date()), -3);
      return { timelineStart: s, totalDays: 30 };
    }
    let minDate = tasks[0].startDate;
    let maxDate = tasks[0].endDate;
    for (const t of tasks) {
      if (t.startDate < minDate) minDate = t.startDate;
      if (t.endDate > maxDate) maxDate = t.endDate;
    }
    const padding = 5;
    const s = addDays(startOfDay(minDate), -padding);
    const days = diffDays(maxDate, minDate) + padding * 2 + 1;
    return { timelineStart: s, totalDays: Math.max(days, 30) };
  }, [tasks]);

  const days = useMemo(() => {
    return Array.from({ length: totalDays }, (_, i) => addDays(timelineStart, i));
  }, [timelineStart, totalDays]);

  const getBarStyle = useCallback(
    (task: Task) => {
      const s = dragState?.taskId === task.id ? dragState.tempStart : task.startDate;
      const e = dragState?.taskId === task.id ? dragState.tempEnd : task.endDate;
      const left = diffDays(s, timelineStart) * DAY_WIDTH;
      const width = (diffDays(e, s) + 1) * DAY_WIDTH - 4;
      return { left, width: Math.max(width, DAY_WIDTH - 4) };
    },
    [timelineStart, dragState],
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, task: Task, mode: DragMode) => {
      e.stopPropagation();
      e.preventDefault();
      dragRef.current = {
        task,
        mode,
        startX: e.clientX,
        origStart: task.startDate,
        origEnd: task.endDate,
        moved: false,
      };
      setDragState({ taskId: task.id, tempStart: task.startDate, tempEnd: task.endDate });
    },
    [],
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 3) drag.moved = true;
      const daysDelta = Math.round(dx / DAY_WIDTH);

      let newStart = drag.origStart;
      let newEnd = drag.origEnd;

      if (drag.mode === 'move') {
        newStart = addDays(drag.origStart, daysDelta);
        newEnd = addDays(drag.origEnd, daysDelta);
      } else if (drag.mode === 'resize-left') {
        newStart = addDays(drag.origStart, daysDelta);
        if (newStart > drag.origEnd) newStart = drag.origEnd;
      } else if (drag.mode === 'resize-right') {
        newEnd = addDays(drag.origEnd, daysDelta);
        if (newEnd < drag.origStart) newEnd = drag.origStart;
      }

      setDragState({ taskId: drag.task.id, tempStart: newStart, tempEnd: newEnd });
    };

    const handleMouseUp = () => {
      const drag = dragRef.current;
      if (!drag) return;

      if (dragState && drag.moved) {
        onUpdateTask({
          ...drag.task,
          startDate: dragState.tempStart,
          endDate: dragState.tempEnd,
        });
      }

      dragRef.current = null;
      setDragState(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, onUpdateTask]);

  const handleBarClick = useCallback(
    (e: React.MouseEvent, task: Task) => {
      if (dragRef.current?.moved) return;
      e.stopPropagation();
      onClickTask(task);
    },
    [onClickTask],
  );

  const isWeekend = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const isToday = (date: Date) => {
    const t = startOfDay(new Date());
    return date.getTime() === t.getTime();
  };

  const todayOffset = useMemo(() => {
    const t = startOfDay(new Date());
    const d = diffDays(t, timelineStart);
    if (d >= 0 && d < totalDays) return d * DAY_WIDTH + DAY_WIDTH / 2;
    return null;
  }, [timelineStart, totalDays]);

  return (
    <div className="gantt-wrapper" ref={containerRef}>
      <div className="gantt-scroll">
        <div
          className="gantt-canvas"
          style={{
            width: totalDays * DAY_WIDTH,
            height: HEADER_HEIGHT + tasks.length * ROW_HEIGHT + 40,
          }}
        >
          {/* Header */}
          <div className="gantt-header" style={{ height: HEADER_HEIGHT }}>
            {days.map((day, i) => (
              <div
                key={i}
                className={`gantt-header-cell ${isWeekend(day) ? 'weekend' : ''} ${isToday(day) ? 'today' : ''}`}
                style={{ left: i * DAY_WIDTH, width: DAY_WIDTH }}
              >
                <span className="day-name">
                  {day.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="day-number">{formatDate(day)}</span>
              </div>
            ))}
          </div>

          {/* Grid lines */}
          <div className="gantt-grid" style={{ top: HEADER_HEIGHT }}>
            {days.map((day, i) => (
              <div
                key={i}
                className={`gantt-grid-col ${isWeekend(day) ? 'weekend' : ''} ${isToday(day) ? 'today' : ''}`}
                style={{ left: i * DAY_WIDTH, width: DAY_WIDTH }}
              />
            ))}
          </div>

          {/* Today line */}
          {todayOffset !== null && (
            <div
              className="gantt-today-line"
              style={{ left: todayOffset, top: HEADER_HEIGHT }}
            />
          )}

          {/* Task bars */}
          <div className="gantt-rows" style={{ top: HEADER_HEIGHT }}>
            {tasks.map((task, rowIdx) => {
              const { left, width } = getBarStyle(task);
              const isDragging = dragState?.taskId === task.id;
              return (
                <div
                  key={task.id}
                  className="gantt-row"
                  style={{ top: rowIdx * ROW_HEIGHT, height: ROW_HEIGHT }}
                >
                  <div
                    className={`gantt-bar ${isDragging ? 'dragging' : ''}`}
                    style={{
                      left,
                      width,
                      backgroundColor: task.color,
                    }}
                    onMouseDown={(e) => handleMouseDown(e, task, 'move')}
                    onClick={(e) => handleBarClick(e, task)}
                  >
                    {/* Resize handles */}
                    <div
                      className="resize-handle resize-left"
                      style={{ width: RESIZE_HANDLE_WIDTH }}
                      onMouseDown={(e) => handleMouseDown(e, task, 'resize-left')}
                    />
                    <div className="bar-content">
                      <span className="bar-title">{task.title}</span>
                      <div className="bar-owners">
                        {task.owners.slice(0, 3).map((owner) => (
                          <span
                            key={owner.id}
                            className="bar-owner-avatar"
                            title={owner.name}
                            style={{ backgroundColor: owner.color }}
                          >
                            {getOwnerInitials(owner.name)}
                          </span>
                        ))}
                        {task.owners.length > 3 && (
                          <span className="bar-owner-more">
                            +{task.owners.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      className="resize-handle resize-right"
                      style={{ width: RESIZE_HANDLE_WIDTH }}
                      onMouseDown={(e) => handleMouseDown(e, task, 'resize-right')}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
