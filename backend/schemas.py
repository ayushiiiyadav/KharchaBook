from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class UserCreate(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class ExpenseCreate(BaseModel):
    amount: float
    category: str
    note: Optional[str] = None

class ExpenseOut(BaseModel):
    id: int
    amount: float
    category: str
    note: Optional[str]
    date: datetime

    class Config:
        from_attributes = True


class IncomeCreate(BaseModel):
    amount: float
    note: Optional[str] = None

class IncomeOut(BaseModel):
    id: int
    amount: float
    note: Optional[str]
    date: datetime

    class Config:
        from_attributes = True


class GoalUpdate(BaseModel):
    name: Optional[str] = None
    target: Optional[float] = None

class GoalAdd(BaseModel):
    amount: float

class GoalOut(BaseModel):
    id: int
    name: str
    target: float
    saved: float

    class Config:
        from_attributes = True