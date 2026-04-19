from sqlalchemy import Column, Integer, String, Float, Boolean, Date, Time, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class UserRoutine(Base):
    __tablename__ = "user_routines"
    
    id = Column(Integer, primary_key=True, index=True)
    day_of_week = Column(String, index=True)  # Monday, Tuesday, etc.
    start_time = Column(String)  # e.g., "09:00"
    end_time = Column(String)    # e.g., "16:00"
    block_type = Column(String)  # "College", "Free", "Sleep"

class Subject(Base):
    __tablename__ = "subjects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category = Column(String)  # "PGCET" or "UG"
    difficulty = Column(Float) # 1-10
    exam_date = Column(Date)
    
    tasks = relationship("Task", back_populates="subject")

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    title = Column(String)
    date_assigned = Column(Date)
    completed = Column(Boolean, default=False)
    hours_allocated = Column(Float)
    
    subject = relationship("Subject", back_populates="tasks")
