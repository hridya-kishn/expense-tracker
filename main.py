from fastapi import FastAPI, HTTPException
from database import create_table
from pydantic import BaseModel, Field
from database import create_table, get_connection
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles


app = FastAPI()
create_table()

@app.get("/")
def home():
    return FileResponse("static/index.html")

app.mount("/static", StaticFiles(directory="static"), name="static")

class ExpenseCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    amount: float = Field(gt=0)
    category: str = Field(min_length=1)
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")

@app.post("/expenses")
def add_expense(expense: ExpenseCreate):
    conn = get_connection()
    cursor = conn.execute(
        "INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)",
        (expense.title, expense.amount, expense.category, expense.date),
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return {"id": new_id, **expense.model_dump()}


@app.get("/expenses")
def list_expenses():
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM expenses ORDER BY date DESC, id DESC"
    ).fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.get("/expenses/summary")
def expense_summary():
    conn = get_connection()
    rows = conn.execute(
        "SELECT category, SUM(amount) AS total, COUNT(*) AS count "
        "FROM expenses GROUP BY category ORDER BY total DESC"
    ).fetchall()
    conn.close()
    categories = [dict(row) for row in rows]
    grand_total = sum(c["total"] for c in categories)
    return {"total": grand_total, "by_category": categories}


@app.get("/expenses/{expense_id}")
def get_expense(expense_id: int):
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM expenses WHERE id = ?", (expense_id,)
    ).fetchone()
    conn.close()
    if row is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return dict(row)

@app.put("/expenses/{expense_id}")
def update_expense(expense_id: int, expense: ExpenseCreate):
    conn = get_connection()
    cursor = conn.execute(
        "UPDATE expenses SET title = ?, amount = ?, category = ?, date = ? WHERE id = ?",
        (expense.title, expense.amount, expense.category, expense.date, expense_id),
    )
    conn.commit()
    changed = cursor.rowcount
    conn.close()
    if changed == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"id": expense_id, **expense.model_dump()}


@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int):
    conn = get_connection()
    cursor = conn.execute(
        "DELETE FROM expenses WHERE id = ?", (expense_id,)
    )
    conn.commit()
    deleted = cursor.rowcount
    conn.close()
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted"}


