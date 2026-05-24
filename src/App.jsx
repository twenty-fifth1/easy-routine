import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  Clock, 
  LayoutGrid, 
  List, 
  Sparkles,
  X
} from 'lucide-react';

const App = () => {
  // 初始状态设为空，在 useEffect 中加载，避免服务端渲染或初始化时的 DOM 冲突
  const [tasks, setTasks] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('Work');
  const [view, setView] = useState('matrix'); 
  const [filter, setFilter] = useState('all');

  // 初始化加载
  useEffect(() => {
    const saved = localStorage.getItem('smart_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse tasks", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // 持久化存储
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('smart_tasks', JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  const categories = ['Work', 'Personal', 'Health', 'Study'];
  const priorities = [
    { id: 'high', label: '紧急且重要', color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
    { id: 'medium', label: '重要但不紧急', color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
    { id: 'low', label: '紧急但不重要', color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' },
    { id: 'none', label: '不重要不紧急', color: 'bg-slate-400', text: 'text-slate-700', bg: 'bg-slate-50' }
  ];

  const addTask = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const newTask = {
      id: Date.now(),
      text: input,
      priority,
      category,
      completed: false,
      createdAt: new Date().toISOString()
    };
    
    setTasks(prev => [newTask, ...prev]);
    setInput('');
  };

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const clearCompletedByPriority = (priority) => {
    setTasks(prev => prev.filter(t => !(t.priority === priority && t.completed)));
  };

    // 优先级权重映射
  const priorityWeight = {
    high: 1,
    medium: 2,
    low: 3,
    none: 4
  };

  // 修改后的过滤与排序逻辑
  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    
    // 基础过滤
    if (filter === 'active') result = result.filter(t => !t.completed);
    if (filter === 'completed') result = result.filter(t => t.completed);
    
    // 优先级排序：高权重在前，同权重按时间倒序
    return result.sort((a, b) => {
      const weightA = priorityWeight[a.priority] || 99;
      const weightB = priorityWeight[b.priority] || 99;
      
      if (weightA !== weightB) {
        return weightA - weightB;
      }
      // 如果优先级相同，则按创建时间倒序（新的在前）
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [tasks, filter]);

  const matrixGroups = useMemo(() => ({
    high: tasks.filter(t => t.priority === 'high'),
    medium: tasks.filter(t => t.priority === 'medium'),
    low: tasks.filter(t => t.priority === 'low'),
    none: tasks.filter(t => t.priority === 'none')
  }), [tasks]);

  useEffect(() => {
    const cleanupOldTasks = () => {
      const now = new Date();
      const currentHour = now.getHours();
      
      if (currentHour >= 4) {
        const today = new Date();
        today.setHours(4, 0, 0, 0);
        
        setTasks(prevTasks => {
          const filtered = prevTasks.filter(task => {
            if (!task.completed) return true;
            
            const taskCreated = new Date(task.createdAt);
            return taskCreated >= today;
          });
          
          if (filtered.length !== prevTasks.length) {
            console.log(`清理了 ${prevTasks.length - filtered.length} 个已完成任务`);
          }
          
          return filtered;
        });
      }
    };
    
    if (isLoaded) {
      cleanupOldTasks();
      
      const interval = setInterval(cleanupOldTasks, 60000);
      
      return () => clearInterval(interval);
    }
  }, [isLoaded]);

  const completionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completedCount = tasks.filter(t => t.completed).length;
    return Math.round((completedCount / tasks.length) * 100);
  }, [tasks]);

  // 如果还没加载完成，显示简单占位，防止 DOM 扫描错误
  if (!isLoaded) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">加载中...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="text-indigo-600" />
                每日清单
              </h1>
              <p className="text-slate-500 mt-1">摆脱混乱，专注真正有价值的事项。</p>
            </div>
            
            <div className="flex items-center gap-4 bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">今日进度</p>
                <p className="text-xl font-bold text-indigo-600">{completionRate}%</p>
              </div>
              <div className="w-16 h-16 relative">
                <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
                  <circle
                    cx="18" cy="18" r="15.915"
                    fill="none"
                    className="stroke-slate-100"
                    strokeWidth="3"
                  />
                  <circle
                    cx="18" cy="18" r="15.915"
                    fill="none"
                    className="stroke-indigo-600 transition-all duration-500"
                    strokeWidth="3"
                    strokeDasharray={`${completionRate}, 100`}
                  />
                </svg>
              </div>
            </div>
          </div>
        </header>

        {/* Input Section */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-8">
          <form onSubmit={addTask} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="输入你想要完成的事情..."
                className="w-full pl-4 pr-12 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 transition-all text-lg"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
              >
                <Plus size={24} />
              </button>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                <AlertCircle size={16} className="text-slate-400" />
                <select 
                  className="bg-transparent border-none focus:ring-0 text-slate-600 font-medium cursor-pointer p-0"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {priorities.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                <LayoutGrid size={16} className="text-slate-400" />
                <select 
                  className="bg-transparent border-none focus:ring-0 text-slate-600 font-medium cursor-pointer p-0"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setView('matrix')}
                  className={`p-2 rounded-lg transition-all ${view === 'matrix' ? 'bg-indigo-100 text-indigo-600' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <LayoutGrid size={20} />
                </button>
                <button 
                  type="button"
                  onClick={() => setView('list')}
                  className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-indigo-100 text-indigo-600' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <List size={20} />
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Content Section */}
        {view === 'matrix' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {priorities.map(p => (
              <div key={p.id} className={`${p.bg} p-6 rounded-3xl border border-white/50 shadow-sm min-h-[250px]`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold flex items-center gap-2 ${p.text}`}>
                    <span className={`w-2 h-2 rounded-full ${p.color}`}></span>
                    {p.label}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-white/50 text-slate-500">
                      {matrixGroups[p.id].length}
                    </span>
                    <button
                      onClick={() => clearCompletedByPriority(p.id)}
                      className="p-1.5 rounded-lg bg-white/50 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                      title="清理已完成"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {matrixGroups[p.id].length === 0 ? (
                    <p className="text-slate-400 text-sm italic py-4">暂无待办事项</p>
                  ) : (
                    matrixGroups[p.id].map(task => (
                      <TaskItem key={task.id} task={task} toggle={toggleTask} del={deleteTask} />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-50">
              <div className="flex gap-4">
                {['all', 'active', 'completed'].map(f => (
                  <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`text-sm font-semibold capitalize px-3 py-1 rounded-full transition-all ${filter === f ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {f === 'all' ? '全部' : f === 'active' ? '进行中' : '已完成'}
                  </button>
                ))}
              </div>
              <button 
                onClick={clearCompleted}
                className="text-xs text-red-500 font-medium hover:underline flex items-center gap-1"
              >
                <Trash2 size={14} /> 清除已完成
              </button>
            </div>
            
            <div className="divide-y divide-slate-50 max-h-[600px] overflow-y-auto">
              {filteredTasks.length === 0 ? (
                <div className="py-20 text-center text-slate-400">
                  <CheckCircle2 size={48} className="mx-auto mb-4 opacity-10" />
                  <p>没有找到相关任务</p>
                </div>
              ) : (
                filteredTasks.map(task => (
                  <div key={task.id} className="p-4 hover:bg-slate-50/50 transition-colors group">
                    <TaskItem task={task} toggle={toggleTask} del={deleteTask} showMeta />
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TaskItem = ({ task, toggle, del, showMeta = false }) => {
  const getPriorityColor = (p) => {
    switch(p) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-amber-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className={`flex items-start gap-3 p-3 bg-white rounded-2xl shadow-sm border border-slate-100 transition-all hover:translate-y-[-2px] hover:shadow-md ${task.completed ? 'opacity-60' : ''}`}>
      <button 
        onClick={() => toggle(task.id)}
        className={`mt-1 flex-shrink-0 transition-colors ${task.completed ? 'text-green-500' : 'text-slate-300 hover:text-indigo-500'}`}
      >
        {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
      </button>
      
      <div className="flex-1 min-w-0">
        <p className={`text-sm md:text-base font-medium transition-all ${task.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
          {task.text}
        </p>
        
        {(showMeta || task.completed) && (
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
              {task.category}
            </span>
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <Clock size={10} />
              {new Date(task.createdAt).toLocaleDateString()}
            </div>
            {showMeta && (
              <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${getPriorityColor(task.priority)}`}></div>
                <span className="text-[10px] text-slate-400 font-medium">
                  {task.priority === 'high' ? '紧急重要' : task.priority === 'medium' ? '重要不紧急' : task.priority === 'low' ? '紧急不重要' : '不重要'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <button 
        onClick={() => del(task.id)}
        className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

export default App;