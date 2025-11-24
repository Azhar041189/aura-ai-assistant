import React from 'react';
import { Check, Trash2, Clock } from 'lucide-react';

const TaskItem = ({ task, onToggle, onDelete }) => {
    return (
        <div className={`task-item glass-panel ${task.completed ? 'completed' : ''}`}>
            <button
                className={`checkbox ${task.completed ? 'checked' : ''}`}
                onClick={() => onToggle(task.id)}
            >
                {task.completed && <Check size={14} strokeWidth={3} />}
            </button>

            <div className="task-content">
                <p className="task-text">{task.text}</p>
                <div className="task-meta">
                    <Clock size={12} />
                    <span>{task.time}</span>
                    <span className="tag">{task.tag}</span>
                </div>
            </div>

            <button className="delete-btn" onClick={() => onDelete(task.id)}>
                <Trash2 size={16} />
            </button>

            <style>{`
        .task-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          transition: all 0.2s;
          background: rgba(255, 255, 255, 0.02);
        }

        .task-item:hover {
          background: rgba(255, 255, 255, 0.05);
          transform: translateX(4px);
        }

        .task-item.completed .task-text {
          text-decoration: line-through;
          color: var(--text-muted);
        }

        .checkbox {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          border: 2px solid var(--border);
          background: transparent;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .checkbox.checked {
          background: var(--primary);
          border-color: var(--primary);
        }

        .task-content {
          flex: 1;
        }

        .task-text {
          font-size: 1rem;
          margin-bottom: 4px;
          font-weight: 500;
        }

        .task-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .tag {
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 0.7rem;
        }

        .delete-btn {
          opacity: 0;
          background: transparent;
          border: none;
          color: #ef4444;
          cursor: pointer;
          padding: 8px;
          border-radius: 6px;
          transition: all 0.2s;
        }

        .task-item:hover .delete-btn {
          opacity: 1;
        }

        .delete-btn:hover {
          background: rgba(239, 68, 68, 0.1);
        }
      `}</style>
        </div>
    );
};

export default TaskItem;
