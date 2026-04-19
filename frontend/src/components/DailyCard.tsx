import { CheckCircle2, Circle } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  subject: string;
  completed: boolean;
  hours: number;
}

interface DailyCardProps {
  day: string;
  tasks: Task[];
  onToggle: (id: number) => void;
}

export default function DailyCard({ day, tasks, onToggle }: DailyCardProps) {
  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  // SVG parameters
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="glass rounded-2xl p-6 flex flex-col items-center hover:-translate-y-1 transition-transform duration-300">
      <h3 className="font-semibold text-slate-800 mb-6 text-lg tracking-wide">{day}</h3>
      
      {/* Progress Ring */}
      <div className="relative flex items-center justify-center mb-8">
        <svg className="w-28 h-28 transform -rotate-90">
          <circle
            className="text-slate-100"
            strokeWidth="6"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="56"
            cy="56"
          />
          <circle
            className="text-primary-500 transition-all duration-1000 ease-out"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="56"
            cy="56"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">
            {progress}%
          </span>
        </div>
      </div>

      {/* Task List */}
      <div className="w-full space-y-4">
        {tasks.map(task => (
          <div key={task.id} className="flex items-center justify-between p-3 hover:bg-slate-50/80 rounded-xl transition-colors group cursor-pointer border border-transparent hover:border-slate-100" onClick={() => onToggle(task.id)}>
            <div className="flex items-center gap-4">
              <button className={`${task.completed ? 'text-primary-500' : 'text-slate-300'} group-hover:scale-110 transition-all`}>
                {task.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
              </button>
              <div>
                <p className={`text-sm font-medium transition-all ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700 group-hover:text-primary-700'}`}>
                  {task.title}
                </p>
                <p className="text-xs text-slate-400">{task.hours} hours</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
              {task.subject}
            </span>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center p-4">
            <p className="text-sm text-slate-400 italic">No tasks planned</p>
          </div>
        )}
      </div>
    </div>
  );
}
