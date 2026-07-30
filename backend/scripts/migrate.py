#!/usr/bin/env python
import os
import sys
import subprocess
from pathlib import Path

# Add the project root to the path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

def run_migration_command(command: str):
    """Run a migration command"""
    cmd = f"alembic {command}"
    print(f"Running: {cmd}")
    result = subprocess.run(cmd, shell=True, cwd=project_root)
    if result.returncode != 0:
        print(f"Error running command: {command}")
        sys.exit(result.returncode)
    return result

def main():
    if len(sys.argv) < 2:
        print("Usage:")
        print("  python scripts/migrate.py init - Initialize alembic")
        print("  python scripts/migrate.py create - Create new migration")
        print("  python scripts/migrate.py upgrade - Apply all migrations")
        print("  python scripts/migrate.py downgrade - Rollback last migration")
        print("  python scripts/migrate.py history - Show migration history")
        print("  python scripts/migrate.py current - Show current revision")
        print("  python scripts/migrate.py reset - Reset database (DANGER!)")
        return
    
    command = sys.argv[1]
    
    if command == "init":
        run_migration_command("init -m 'Initial migration'")
    elif command == "create":
        if len(sys.argv) > 2:
            message = sys.argv[2]
            run_migration_command(f"revision --autogenerate -m '{message}'")
        else:
            run_migration_command("revision --autogenerate -m 'Migration'")
    elif command == "upgrade":
        run_migration_command("upgrade head")
    elif command == "downgrade":
        if len(sys.argv) > 2:
            revision = sys.argv[2]
            run_migration_command(f"downgrade {revision}")
        else:
            run_migration_command("downgrade -1")
    elif command == "history":
        run_migration_command("history")
    elif command == "current":
        run_migration_command("current")
    elif command == "reset":
        print("WARNING: This will reset your database!")
        confirm = input("Are you sure? Type 'yes' to continue: ")
        if confirm.lower() == 'yes':
            run_migration_command("downgrade base")
            run_migration_command("upgrade head")
            print("Database reset complete!")
        else:
            print("Reset cancelled.")
    else:
        print(f"Unknown command: {command}")

if __name__ == "__main__":
    main()