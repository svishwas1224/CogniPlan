import { useState, useEffect } from 'react';
import { Book, Trash2, PlusCircle, Calendar, Hash, BarChart } from 'lucide-react';

interface Subject {
  id: number;
  name: string;
  category: string;
  difficulty: number;
  exam_date: string;
}

export default function SubjectManager() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState(5);
  const [examDate, setExamDate] = useState('');

  const fetchSubjects = () => {
    setLoading(true);
    fetch('http://localhost:8000/api/subjects')
      .then(res => res.json())
      .then(data => {
        if(data.subjects) setSubjects(data.subjects);
        setLoading(false);
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleDelete = (id: number) => {
    fetch(`http://localhost:8000/api/subjects/${id}`, { method: 'DELETE' })
      .then(() => fetchSubjects())
      .catch(console.error);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      category: category || 'General',
      difficulty: Number(difficulty),
      exam_date: examDate || new Date().toISOString().split('T')[0]
    };

    fetch('http://localhost:8000/api/setup-subject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(() => {
      setName('');
      setCategory('');
      setDifficulty(5);
      setExamDate('');
      fetchSubjects();
    })
    .catch(console.error);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* List Subects */}
      <div className="lg:col-span-2 space-y-6">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Book className="text-primary-500 w-6 h-6" />
            <h2 className="text-2xl font-semibold text-slate-800">Your Study Subjects</h2>
          </div>
          
          {loading ? (
             <p className="text-slate-500">Loading your subjects...</p>
          ) : subjects.length === 0 ? (
             <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-slate-500">You haven't added any subjects yet. Add one to get started!</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map(sub => (
                <div key={sub.id} className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative group">
                   <button 
                     onClick={() => handleDelete(sub.id)}
                     className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                   >
                     <Trash2 className="w-5 h-5"/>
                   </button>
                   <h3 className="font-semibold text-slate-800 text-lg mb-1">{sub.name}</h3>
                   <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full mb-4">
                     {sub.category}
                   </span>
                   <div className="space-y-2 text-sm text-slate-500">
                     <div className="flex items-center gap-2">
                       <BarChart className="w-4 h-4"/> 
                       <span>Difficulty: {sub.difficulty}/10</span>
                     </div>
                     <div className="flex items-center gap-2 text-primary-600 font-medium">
                       <Calendar className="w-4 h-4"/> 
                       <span>Exam: {sub.exam_date}</span>
                     </div>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Subject Form */}
      <div>
        <div className="glass rounded-2xl p-6 sticky top-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-primary-500"/> Add Subject
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Subject Name</label>
              <input 
                required
                value={name} onChange={e => setName(e.target.value)}
                type="text" 
                placeholder="e.g. Physics, History"
                className="w-full rounded-lg border-slate-200 shadow-sm focus:border-primary-500 focus:ring focus:ring-primary-200 transition-colors px-4 py-2 bg-slate-50 border outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category (Optional)</label>
              <input 
                value={category} onChange={e => setCategory(e.target.value)}
                type="text" 
                placeholder="e.g. High School, College"
                className="w-full rounded-lg border-slate-200 shadow-sm focus:border-primary-500 focus:ring focus:ring-primary-200 transition-colors px-4 py-2 bg-slate-50 border outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center justify-between">
                <span>Difficulty (1-10)</span>
                <span className="text-primary-600 font-bold">{difficulty}</span>
              </label>
              <input 
                type="range" 
                min="1" max="10" 
                value={difficulty} onChange={e => setDifficulty(Number(e.target.value))}
                className="w-full accent-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Exam Date</label>
              <input 
                required
                type="date" 
                value={examDate} onChange={e => setExamDate(e.target.value)}
                className="w-full rounded-lg border-slate-200 shadow-sm focus:border-primary-500 focus:ring focus:ring-primary-200 transition-colors px-4 py-2 bg-slate-50 border outline-none"
              />
            </div>
            <button 
              type="submit"
              className="w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 rounded-lg shadow-md transition-all hover:shadow-lg flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-5 h-5"/> Save Subject
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
