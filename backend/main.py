from fastapi import FastAPI, HTTPException
from backend.database import get_connection

app = FastAPI()


@app.get("/")
def home():
    return {"message": "Between the Pages backend is running!"}


@app.get("/books")
def get_books():

    connection = None

    try:
        connection = get_connection()

        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT * FROM books
            ORDER BY title
        """)

        books = cursor.fetchall()

        cursor.close()

        return books

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve books"
        )

    finally:
        if connection and connection.is_connected():
            connection.close()