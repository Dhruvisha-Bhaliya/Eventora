from fastapi import FastAPI

app = FastAPI(
    title="Eventora API",
    description="Eventora is an event management platform that allows users to create, manage, and attend events seamlessly. This API provides endpoints for managing events, users, and registrations.",   
    version="1.0.0"
)

@app.get("/")
def root():
    return {"message": "Welcome to the Eventora API!","status": "API is running successfully."}

@app.get("/health")
def health_check():
    return {"status": "healthy"}