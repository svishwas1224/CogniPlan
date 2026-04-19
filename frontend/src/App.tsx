import { useState, useEffect } from 'react';
import DailyCard from './components/DailyCard';
import SubjectManager from './components/SubjectManager';
import { BookOpen, Calendar, Clock, RotateCcw, LayoutDashboard, Settings } from 'lucide-react';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentTab, setCurrentTab] = useState('dashboard');

  useEffect(() => {
    // Fetch today's tasks
    fetch(`http://localhost:8000/api/daily-view?date_str=${date}`)
      .then(res => res.json())
      .then(data => {
         if(data.tasks) setTasks(data.tasks);
      })
      .catch(err => console.error(err));
  }, [date]);

  const toggleTask = (id: number) => {
    const task = tasks.find((t: any) => t.id === id);
    if (!task) return;
    
    // Optimistic UI update
    setTasks(tasks.map((t: any) => t.id === id ? { ...t, completed: !t.completed } : t));

    fetch(`http://localhost:8000/api/update-progress/${id}?completed=${!task.completed}`, {
      method: 'PUT'
    }).catch(console.error);
  };

  const generatePlan = () => {
    fetch(`http://localhost:8000/api/generate-plan?date_str=${date}`, { method: 'POST' })
      .then(res => res.json())
      .then(() => {
        // Refresh
        fetch(`http://localhost:8000/api/daily-view?date_str=${date}`)
          .then(res => res.json())
          .then(data => setTasks(data.tasks || []));
      });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-12">
      {/* Top Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-tr from-primary-600 to-indigo-500 rounded-xl text-white shadow-lg shadow-primary-500/30">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">CogniPlan Desktop</h1>
              <p className="text-slate-500 text-sm font-medium">Your Local Study Partner</p>
            </div>
          </div>
          <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-inner">
             <button 
               onClick={() => setCurrentTab('dashboard')}
               className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                 currentTab === 'dashboard' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
               }`}
             >
               <LayoutDashboard className="w-4 h-4"/> Dashboard
             </button>
             <button 
               onClick={() => setCurrentTab('subjects')}
               className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                 currentTab === 'subjects' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
               }`}
             >
               <Settings className="w-4 h-4"/> Manage Subjects
             </button>
          </div>
        </div>
      </nav>

      {/* Main Content Arena */}
      <main className="max-w-7xl mx-auto px-6 pt-10 animate-fade-in">
        {currentTab === 'dashboard' ? (
          <div className="space-y-8 animate-slide-up">
            
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome Back!</h2>
                <p className="text-slate-500 mt-1">Ready to conquer your tasks for today?</p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="flex bg-white shadow-sm border border-slate-200 p-1.5 rounded-xl">
                   <button className="px-5 py-2 rounded-lg bg-slate-100 text-sm font-semibold text-slate-700 flex items-center gap-2">
                     <Calendar className="w-4 h-4 text-primary-500"/> Today
                   </button>
                 </div>
                 <button onClick={generatePlan} className="bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-md shadow-primary-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95">
                    <RotateCcw className="w-4 h-4" /> Generate Plan
                 </button>
              </div>
            </div>

            {/* Dashboard Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               <DailyCard day="Today's Plan" tasks={tasks} onToggle={toggleTask} />
               
               {/* Mocking other days */}
               <div className="opacity-60 grayscale-[50%] pointer-events-none">
                 <DailyCard day="Tomorrow" tasks={[]} onToggle={() => {}} />
               </div>
               
               <div className="lg:col-span-2 glass rounded-2xl flex flex-col justify-center items-center h-full min-h-[300px] border border-white relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-indigo-500/5 group-hover:from-primary-500/10 group-hover:to-indigo-500/10 transition-colors"></div>
                  <div className="text-center space-y-4 relative z-10 p-8">
                     <div className="w-20 h-20 bg-white shadow-xl shadow-primary-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-100 group-hover:-translate-y-2 transition-transform duration-500">
                       <Clock className="w-10 h-10 text-primary-500" />
                     </div>
                     <h3 className="text-xl font-bold text-slate-800">Timeline Generation Active</h3>
                     <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
                       Tasks are dynamically generated based on your registered subjects, difficulty factors, and impending exam dates.
                     </p>
                  </div>
               </div>
            </div>
          </div>
        ) : (
          <div className="animate-slide-up">
            <SubjectManager />
          </div>
        )}
      </main>
    </div>
  );
}
