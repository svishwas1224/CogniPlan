from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import datetime
from pydantic import BaseModel

from . import models, database, scheduler

# Create tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="CogniPlan AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow local vite server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Schemas ---
class RoutineSetup(BaseModel):
    day_of_week: str
    start_time: str
    end_time: str
    block_type: str

class SubjectSetup(BaseModel):
    name: str
    category: str
    difficulty: float
    exam_date: datetime.date

# --- AI Stub ---
def split_syllabus_with_ai(syllabus_text: str, engine: str = "mistral"):
    """
    Mock integration for Mistral or Gemini.
    In a real app, this would use `mistralai` or `google.generativeai`
    """
    return [
        {"topic": "Chapter 1: Intro", "estimated_hours": 2},
        {"topic": "Chapter 2: Core Concepts", "estimated_hours": 4}
    ]

# --- Endpoints ---
@app.get("/")
def health_check():
    return {"status": "ok", "app": "CogniPlan Local"}

@app.post("/api/setup-routine")
def setup_routine(routine: RoutineSetup, db: Session = Depends(get_db)):
    db_routine = models.UserRoutine(**routine.dict())
    db.add(db_routine)
    db.commit()
    db.refresh(db_routine)
    return db_routine

@app.post("/api/setup-subject")
def setup_subject(subject: SubjectSetup, db: Session = Depends(get_db)):
    db_subject = models.Subject(**subject.dict())
    db.add(db_subject)
    db.commit()
    db.refresh(db_subject)
    return db_subject

@app.get("/api/subjects")
def get_subjects(db: Session = Depends(get_db)):
    subjects = db.query(models.Subject).all()
    return {"subjects": subjects}

@app.delete("/api/subjects/{subject_id}")
def delete_subject(subject_id: int, db: Session = Depends(get_db)):
    subject = db.query(models.Subject).filter(models.Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    # Also delete associated tasks
    db.query(models.Task).filter(models.Task.subject_id == subject_id).delete()
    db.delete(subject)
    db.commit()
    return {"status": "deleted"}

@app.post("/api/generate-plan")
def generate_plan(date_str: str = None, db: Session = Depends(get_db)):
    target_date = datetime.date.fromisoformat(date_str) if date_str else datetime.date.today()
    s = scheduler.SmartScheduler(db)
    new_tasks = s.generate_daily_plan(target_date)
    
    assigned_tasks = []
    for t_data in new_tasks:
        task = models.Task(
            subject_id=t_data["subject_id"],
            title=t_data["title"],
            date_assigned=target_date,
            hours_allocated=t_data["hours_allocated"]
        )
        db.add(task)
        assigned_tasks.append(task)
        
    db.commit()
    
    return {"message": f"Planned {len(new_tasks)} blocks", "tasks": new_tasks}

@app.get("/api/daily-view")
def get_daily_view(date_str: str = None, db: Session = Depends(get_db)):
    target_date = datetime.date.fromisoformat(date_str) if date_str else datetime.date.today()
    tasks = db.query(models.Task).filter(models.Task.date_assigned == target_date).all()
    
    result = []
    for t in tasks:
        result.append({
            "id": t.id,
            "title": t.title,
            "subject": t.subject.name,
            "completed": t.completed,
            "hours": t.hours_allocated
        })
    return {"date": target_date, "tasks": result}

@app.put("/api/update-progress/{task_id}")
def update_progress(task_id: int, completed: bool, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task.completed = completed
    db.commit()
    return {"status": "updated", "taskId": task_id, "completed": completed}

