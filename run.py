import subprocess
import os
import sys
import time

def main():
    print("Starting CogniPlan Local servers...")
    
    # Pre-populate database with dummy subjects if none exist to make it work immediately
    try:
        from backend.database import SessionLocal, engine
        from backend import models
        import datetime
        
        models.Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        if db.query(models.Subject).count() == 0:
            db.add(models.Subject(name="PGCET Math", category="PGCET", difficulty=8, exam_date=datetime.date(datetime.date.today().year, 5, 24)))
            db.add(models.Subject(name="UG OS", category="UG", difficulty=6, exam_date=datetime.date(datetime.date.today().year, 6, 8)))
            db.add(models.UserRoutine(day_of_week=datetime.datetime.now().strftime("%A"), start_time="09:00", end_time="16:00", block_type="College"))
            db.commit()
        db.close()
    except Exception as e:
        print(f"Db init error (expected if requirements missing): {e}")

    backend_cmd = [sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", "8000"]
    frontend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend")
    
    # Assuming npm is in PATH
    frontend_cmd = ["npm", "run", "dev"]
    
    print("Launching FastAPI (Port 8000)...")
    backend_proc = subprocess.Popen(backend_cmd)
    
    print("Launching vite (Frontend)...")
    frontend_proc = subprocess.Popen(frontend_cmd, cwd=frontend_dir, shell=True)
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down servers...")
        backend_proc.terminate()
        frontend_proc.terminate()
        backend_proc.wait()
        frontend_proc.wait()
        print("Done.")

if __name__ == "__main__":
    main()
