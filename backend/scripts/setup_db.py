#!/usr/bin/env python
"""
Database setup script for the Clinic Appointment System
"""
import os
import sys
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the project root to the path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from app.models import Base
from app.database import SQLALCHEMY_DATABASE_URL

def create_database():
    """Create the database if it doesn't exist"""
    try:
        # Connect to default database
        engine = create_engine('postgresql://postgres:postgres@localhost:5432/postgres')
        conn = engine.connect()
        conn.execute(text("COMMIT"))
        
        # Check if database exists
        result = conn.execute(
            text("SELECT 1 FROM pg_database WHERE datname = 'clinic_db'")
        )
        exists = result.fetchone()
        
        if not exists:
            conn.execute(text("CREATE DATABASE clinic_db"))
            print("✅ Database 'clinic_db' created successfully")
        else:
            print("ℹ️ Database 'clinic_db' already exists")
        
        conn.close()
    except Exception as e:
        print(f"❌ Error creating database: {e}")
        sys.exit(1)

def drop_database():
    """Drop the database (DANGER!)"""
    try:
        confirm = input("⚠️ This will delete ALL data. Are you sure? Type 'yes' to continue: ")
        if confirm.lower() != 'yes':
            print("Cancelled.")
            return
        
        engine = create_engine('postgresql://postgres:postgres@localhost:5432/postgres')
        conn = engine.connect()
        conn.execute(text("COMMIT"))
        
        # Terminate all connections to the database
        conn.execute(text("""
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = 'clinic_db'
            AND pid <> pg_backend_pid()
        """))
        
        conn.execute(text("DROP DATABASE IF EXISTS clinic_db"))
        conn.close()
        print("✅ Database dropped successfully")
    except Exception as e:
        print(f"❌ Error dropping database: {e}")
        sys.exit(1)

def reset_database():
    """Reset the database (drop and recreate)"""
    print("🔄 Resetting database...")
    drop_database()
    create_database()
    print("✅ Database reset complete!")

def main():
    if len(sys.argv) < 2:
        print("Usage:")
        print("  python scripts/setup_db.py create - Create database")
        print("  python scripts/setup_db.py drop - Drop database")
        print("  python scripts/setup_db.py reset - Reset database")
        print("  python scripts/setup_db.py migrate - Run migrations")
        return
    
    command = sys.argv[1]
    
    if command == "create":
        create_database()
    elif command == "drop":
        drop_database()
    elif command == "reset":
        reset_database()
    elif command == "migrate":
        # Run alembic migrations
        import subprocess
        subprocess.run(["alembic", "upgrade", "head"], cwd=project_root)
    else:
        print(f"Unknown command: {command}")

if __name__ == "__main__":
    main()