from fastapi import FastAPI
from sqlalchemy import text
from app.database import engine

app = FastAPI()

@app.get("/")
def test_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"message":"Psotgresql connected successfully!"}
    except Exception as e:
        return {"error":str(e)}

@app.get("/tables")
def get_tables():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT tablename
                FROM pg_catalog.pg_tables
                WHERE schemaname = 'public'
                ORDER BY tablename;
             """))

            tables = [row[0] for row in result]
        return{
            "tables":tables
        }
    except Exception as e:
        return {"error": str(e)}