from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, Base
import models
import schemas
from auth import hash_password, verify_password, create_access_token
from deps import get_db, get_current_user
from typing import List

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "KharchaBook backend is alive"}

@app.post("/signup", response_model=schemas.UserOut)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.username == user.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already taken")

    new_user = models.User(
        username=user.username,
        hashed_password=hash_password(user.password)
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/login", response_model=schemas.Token)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_access_token(data={"sub": db_user.username})
    return {"access_token": token, "token_type": "bearer"}

# ---------- EXPENSES ----------

@app.post("/expenses", response_model=schemas.ExpenseOut)
def add_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_expense = models.Expense(**expense.dict(), user_id=current_user.id)
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense

@app.get("/expenses", response_model=List[schemas.ExpenseOut])
def get_expenses(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Expense).filter(models.Expense.user_id == current_user.id).all()


# ---------- INCOME ----------

@app.post("/income", response_model=schemas.IncomeOut)
def add_income(income: schemas.IncomeCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_income = models.Income(**income.dict(), user_id=current_user.id)
    db.add(new_income)
    db.commit()
    db.refresh(new_income)
    return new_income

@app.get("/income", response_model=List[schemas.IncomeOut])
def get_income(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Income).filter(models.Income.user_id == current_user.id).all()


# ---------- GOAL ----------

@app.get("/goal", response_model=schemas.GoalOut)
def get_goal(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    goal = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).first()
    if not goal:
        goal = models.Goal(user_id=current_user.id)
        db.add(goal)
        db.commit()
        db.refresh(goal)
    return goal

@app.put("/goal", response_model=schemas.GoalOut)
def update_goal(update: schemas.GoalUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    goal = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).first()
    if not goal:
        goal = models.Goal(user_id=current_user.id)
        db.add(goal)
        db.commit()
        db.refresh(goal)

    if update.name is not None:
        goal.name = update.name
    if update.target is not None:
        goal.target = update.target
    db.commit()
    db.refresh(goal)
    return goal

@app.post("/goal/add", response_model=schemas.GoalOut)
def add_to_goal(add: schemas.GoalAdd, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    goal = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).first()
    if not goal:
        goal = models.Goal(user_id=current_user.id)
        db.add(goal)
        db.commit()
        db.refresh(goal)

    goal.saved += add.amount
    db.commit()
    db.refresh(goal)
    return goal

# ---------- EXPENSES (edit/delete) ----------

@app.put("/expenses/{expense_id}", response_model=schemas.ExpenseOut)
def update_expense(
    expense_id: int,
    expense: schemas.ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_expense = (
        db.query(models.Expense)
        .filter(models.Expense.id == expense_id, models.Expense.user_id == current_user.id)
        .first()
    )
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    db_expense.amount = expense.amount
    db_expense.category = expense.category
    db_expense.note = expense.note
    db.commit()
    db.refresh(db_expense)
    return db_expense


@app.delete("/expenses/{expense_id}")
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_expense = (
        db.query(models.Expense)
        .filter(models.Expense.id == expense_id, models.Expense.user_id == current_user.id)
        .first()
    )
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    db.delete(db_expense)
    db.commit()
    return {"detail": "Expense deleted"}


# ---------- INCOME (edit/delete) ----------

@app.put("/income/{income_id}", response_model=schemas.IncomeOut)
def update_income(
    income_id: int,
    income: schemas.IncomeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_income = (
        db.query(models.Income)
        .filter(models.Income.id == income_id, models.Income.user_id == current_user.id)
        .first()
    )
    if not db_income:
        raise HTTPException(status_code=404, detail="Income not found")

    db_income.amount = income.amount
    db_income.note = income.note
    db.commit()
    db.refresh(db_income)
    return db_income


@app.delete("/income/{income_id}")
def delete_income(
    income_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_income = (
        db.query(models.Income)
        .filter(models.Income.id == income_id, models.Income.user_id == current_user.id)
        .first()
    )
    if not db_income:
        raise HTTPException(status_code=404, detail="Income not found")

    db.delete(db_income)
    db.commit()
    return {"detail": "Income deleted"}