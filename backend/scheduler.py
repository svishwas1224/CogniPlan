import datetime
from sqlalchemy.orm import Session
from . import models

class SmartScheduler:
    def __init__(self, db: Session):
        self.db = db

    def calculate_priority_score(self, volume: int, difficulty: float, days_until_exam: int):
        # WP = (V * D) / U
        if days_until_exam <= 0:
            days_until_exam = 1  # Avoid division by zero
        return (volume * difficulty) / days_until_exam

    def generate_daily_plan(self, date: datetime.date):
        # 1. Fetch available "Free" hours for the relevant day (and calculate total available)
        day_name = date.strftime("%A")
        routines = self.db.query(models.UserRoutine).filter(models.UserRoutine.day_of_week == day_name).all()
        
        # Calculate free hours. If Sunday, treat as open day or apply "Holiday" rule
        total_free_hours = 0
        if day_name == "Sunday":
            total_free_hours = 12 # Sunday High-Intensity fallback override
        else:
            for r in routines:
                if r.block_type == "Free":
                    # Simple heuristic: parse "HH:MM" diff
                    t_start = datetime.datetime.strptime(r.start_time, "%H:%M")
                    t_end = datetime.datetime.strptime(r.end_time, "%H:%M")
                    delta = t_end - t_start
                    total_free_hours += delta.total_seconds() / 3600.0
                    
        # If no routine set, let's default to standard 6 hours free
        if total_free_hours <= 0 and day_name != "Sunday":
             total_free_hours = 6
             
        # 2. Get active subjects and calculate their scores
        subjects = self.db.query(models.Subject).all()
        scored_subjects = []
        for sub in subjects:
            days_until = (sub.exam_date - date).days
            
            # Exam Mode rule: If < 7 days, prioritize aggressively
            is_exam_mode = days_until < 14
            
            # WP = V * D / U (assuming volume is 1 for now if no chapters specified)
            score = self.calculate_priority_score(1, sub.difficulty, max(days_until, 1))
            scored_subjects.append((score, sub))
            
        # Sort by priority
        scored_subjects.sort(key=lambda x: x[0], reverse=True)
        
        # 3. Time Allocation
        # Simple proportional distribution or greedy allocation
        tasks = []
        remaining_hours = total_free_hours
        
        for score, sub in scored_subjects:
            if remaining_hours <= 0:
                break
            
            # Give highest priority subjects max 3 hours (or max remaining)
            alloc = min(3, remaining_hours)
            tasks.append({
                "subject_id": sub.id,
                "title": f"Study {sub.name}",
                "hours_allocated": alloc
            })
            remaining_hours -= alloc

        # Return tasks assigned for this day
        return tasks
