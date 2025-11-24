import React, { useState, useEffect } from 'react';
import TaskItem from './TaskItem';
import { Plus, Calendar } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

const TaskManager = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTaskText, setNewTaskText] = useState('');

  useEffect(() => {
    if (user) {
      fetchTasks();
    } else {
      setTasks([]);
      setLoading(false);
    }
  }, [user]);

  const fetchTasks = async () => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!newTaskText.trim() || !user) return;

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ text: newTaskText, user_id: user.id }])
        .select();

      if (error) throw error;
      setTasks([...data, ...tasks]);
      setNewTaskText('');
    } catch (error) {
      console.error('Error adding task:', error.message);
    }
  };

  const toggleTask = async (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ completed: !task.completed })
        .eq('id', id);

      if (error) throw error;
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    } catch (error) {
      console.error('Error updating task:', error.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error.message);
    }
  };

  if (!user) {
    return (
      <div className="task-manager flex-center">
        <div style={{ textAlign: 'center' }}>
          <h2>Sign in to manage your tasks</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Create an account to sync your tasks across all devices.</p>
        </div>
        <style>{`.task-manager { height: 100%; }`}</style>
      </div>
    );
  }

  return (
    <div className="task-manager">
      <header className="task-header">
        <div>
          <h2>My Tasks</h2>
          <p className="subtitle">You have {tasks.filter(t => !t.completed).length} pending tasks</p>
        </div>
      </header>

      <div className="add-task-section">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          className="task-input"
        />
        <button className="btn-primary flex-center" style={{ gap: '8px' }} onClick={addTask}>
          <Plus size={18} />
          Add Task
        </button>
      </div>

      <div className="task-list">
        <div className="date-separator">
          <Calendar size={14} />
          <span>Today, {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        </div>

        {loading ? (
          <div className="flex-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="flex-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No tasks yet. Add one above!</div>
        ) : (
          tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          ))
        )}
      </div>

      <style>{`
        .task-manager {
          padding: 2rem;
          height: 100%;
          overflow-y: auto;
        }

        .task-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .task-header h2 {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .subtitle {
          color: var(--text-muted);
        }

        .add-task-section {
          display: flex;
          gap: 12px;
          margin-bottom: 2rem;
          max-width: 800px;
          margin-left: auto;
          margin-right: auto;
        }

        .task-input {
          flex: 1;
          padding: 12px 16px;
          background: var(--bg-panel);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          color: var(--text-main);
          outline: none;
          transition: border-color 0.2s;
        }

        .task-input:focus {
          border-color: var(--primary);
        }

        .date-separator {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-muted);
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-left: 4px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .task-list {
          max-width: 800px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default TaskManager;
