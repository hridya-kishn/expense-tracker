# Expense Tracker

A web app to record daily expenses and see where the money goes.

## What it stores (one expense)
- id: unique number, made automatically
- title: what you bought, e.g. "Lunch"
- amount: how much, e.g. 120.50
- category: Food, Travel, Bills, Shopping, Other
- date: when you spent it

## API endpoints
- POST /expenses: add a new expense
- GET /expenses: list all expenses (filter by category or date)
- GET /expenses/{id}: get one expense
- PUT /expenses/{id}: edit an expense
- DELETE /expenses/{id}: remove an expense
- GET /expenses/summary: total spent per category

## Frontend
- Form to add an expense
- List of expenses with edit and delete
- Summary cards and a chart by category

## Tech
- Backend: Python, FastAPI, SQLite
- Frontend: HTML, CSS, JavaScript