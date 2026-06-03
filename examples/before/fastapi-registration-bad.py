from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import sqlite3
import hashlib
import smtplib
from email.mime.text import MIMEText
import random
import string
import time

app = FastAPI()

# Database setup
def get_db():
    conn = sqlite3.connect("users.db")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT,
            username TEXT,
            password TEXT,
            is_verified INTEGER DEFAULT 0,
            verification_code TEXT,
            created_at REAL
        )
    """)
    return conn


@app.post("/register")
async def register(request: Request):
    body = await request.json()

    email = body.get("email")
    username = body.get("username")
    password = body.get("password")

    # Basic validation
    if not email or not username or not password:
        return JSONResponse(
            status_code=400,
            content={"error": "All fields are required"}
        )

    if "@" not in email:
        return JSONResponse(
            status_code=400,
            content={"error": "Invalid email"}
        )

    # Check if user exists
    db = get_db()
    cursor = db.execute(
        f"SELECT * FROM users WHERE email = '{email}' OR username = '{username}'"
    )
    existing = cursor.fetchone()

    if existing:
        return JSONResponse(
            status_code=400,
            content={"error": "User already exists"}
        )

    # Hash password
    hashed = hashlib.md5(password.encode()).hexdigest()

    # Generate verification code
    code = "".join(random.choices(string.digits, k=6))

    # Insert user
    db.execute(
        f"INSERT INTO users (email, username, password, verification_code, created_at) "
        f"VALUES ('{email}', '{username}', '{hashed}', '{code}', {time.time()})"
    )
    db.commit()
    db.close()

    # Send verification email
    msg = MIMEText(f"""
        Hi {username},

        Your verification code is: {code}

        Please verify your account within 24 hours.

        Thanks,
        The Team
    """)
    msg["Subject"] = "Verify your email"
    msg["From"] = "noreply@myapp.com"
    msg["To"] = email

    server = smtplib.SMTP("smtp.gmail.com", 587)
    server.starttls()
    server.login("noreply@myapp.com", "mypassword123")
    server.sendmail("noreply@myapp.com", email, msg.as_string())
    server.quit()

    return JSONResponse(
        status_code=200,
        content={"message": "Registration successful. Check your email for verification code."}
    )


@app.post("/verify")
async def verify(request: Request):
    body = await request.json()

    email = body.get("email")
    code = body.get("code")

    db = get_db()
    cursor = db.execute(
        f"SELECT * FROM users WHERE email = '{email}' AND verification_code = '{code}'"
    )
    user = cursor.fetchone()

    if not user:
        return JSONResponse(
            status_code=400,
            content={"error": "Invalid code"}
        )

    db.execute(f"UPDATE users SET is_verified = 1 WHERE email = '{email}'")
    db.commit()
    db.close()

    return JSONResponse(
        status_code=200,
        content={"message": "Email verified successfully"}
    )


@app.post("/login")
async def login(request: Request):
    body = await request.json()

    email = body.get("email")
    password = body.get("password")

    db = get_db()
    hashed = hashlib.md5(password.encode()).hexdigest()

    cursor = db.execute(
        f"SELECT * FROM users WHERE email = '{email}' AND password = '{hashed}'"
    )
    user = cursor.fetchone()
    db.close()

    if not user:
        return JSONResponse(
            status_code=401,
            content={"error": "Invalid credentials"}
        )

    if user[4] == 0:  # is_verified column
        return JSONResponse(
            status_code=403,
            content={"error": "Email not verified"}
        )

    # Generate a simple token
    token = hashlib.sha256(f"{email}{time.time()}".encode()).hexdigest()

    return JSONResponse(
        status_code=200,
        content={
            "message": "Login successful",
            "token": token,
            "user": {
                "id": user[0],
                "email": user[1],
                "username": user[2],
            }
        }
    )


@app.post("/resend-verification")
async def resend_verification(request: Request):
    body = await request.json()
    email = body.get("email")

    db = get_db()
    cursor = db.execute(f"SELECT * FROM users WHERE email = '{email}'")
    user = cursor.fetchone()

    if not user:
        return JSONResponse(
            status_code=404,
            content={"error": "User not found"}
        )

    # Generate new code
    code = "".join(random.choices(string.digits, k=6))
    db.execute(
        f"UPDATE users SET verification_code = '{code}' WHERE email = '{email}'"
    )
    db.commit()
    db.close()

    # Send email again
    msg = MIMEText(f"Your new verification code is: {code}")
    msg["Subject"] = "New verification code"
    msg["From"] = "noreply@myapp.com"
    msg["To"] = email

    server = smtplib.SMTP("smtp.gmail.com", 587)
    server.starttls()
    server.login("noreply@myapp.com", "mypassword123")
    server.sendmail("noreply@myapp.com", email, msg.as_string())
    server.quit()

    return JSONResponse(
        status_code=200,
        content={"message": "Verification code resent"}
    )


@app.get("/users")
async def get_users():
    db = get_db()
    cursor = db.execute("SELECT * FROM users")
    users = cursor.fetchall()
    db.close()

    result = []
    for user in users:
        result.append({
            "id": user[0],
            "email": user[1],
            "username": user[2],
            "is_verified": bool(user[4]),
            "created_at": user[6],
        })

    return JSONResponse(status_code=200, content={"users": result})


@app.delete("/users/{user_id}")
async def delete_user(user_id: int):
    db = get_db()
    db.execute(f"DELETE FROM users WHERE id = {user_id}")
    db.commit()
    db.close()

    return JSONResponse(
        status_code=200,
        content={"message": "User deleted"}
    )
