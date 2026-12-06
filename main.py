from database import engine, Base
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session

import models
import schemas

from database import engine, get_db

app = FastAPI()
Base.metadata.create_all(bind=engine)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        # Add your Vercel frontend URL here later
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to AI Support Ticket API"}


@app.get("/about")
def about():
    return {
        "project": "AI Support Ticket API",
        "developer": "Student",
        "status": "Learning FastAPI"
    }


@app.post("/tickets")
def create_ticket(ticket: schemas.TicketCreate, db: Session = Depends(get_db)):

    new_ticket = models.TicketModel(
        customer_name=ticket.customer_name,
        issue=ticket.issue,
        description=ticket.description
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return {
        "message": "Ticket created successfully",
        "ticket_id": new_ticket.id,
        "customer_name": new_ticket.customer_name,
        "issue": new_ticket.issue,
        "description": new_ticket.description,
        "status": new_ticket.status
    }
@app.get("/tickets")
def get_tickets(db: Session = Depends(get_db)):

    tickets = db.query(models.TicketModel).all()

    return tickets
@app.get("/tickets/{ticket_id}")
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):

    ticket = db.query(models.TicketModel).filter(
        models.TicketModel.id == ticket_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )

    return ticket
@app.put("/tickets/{ticket_id}")
def update_ticket(ticket_id: int, status: str, db: Session = Depends(get_db)):

    ticket = db.query(models.TicketModel).filter(
        models.TicketModel.id == ticket_id
    ).first()

    if ticket is None:
        return {"message": "Ticket not found"}

    ticket.status = status

    db.commit()
    db.refresh(ticket)

    return {
        "message": "Ticket updated successfully",
        "ticket_id": ticket.id,
        "status": ticket.status
    }
@app.delete("/tickets/{ticket_id}")
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):

    ticket = db.query(models.TicketModel).filter(
        models.TicketModel.id == ticket_id
    ).first()

    if ticket is None:
        return {"message": "Ticket not found"}

    db.delete(ticket)
    db.commit()

    return {
        "message": "Ticket deleted successfully",
        "ticket_id": ticket_id
    }