from fastapi import APIRouter, Depends, HTTPException, Request, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import JWTError, jwt
from pathlib import Path
import uuid

from app.database import get_db

from app.schemas.user import (
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse
)

from app.services.auth_service import (
    login_user,
    register_user
)
from app.services.activity_log_service import get_request_ip, log_activity


from app.models.users import User

from app.core.security import (
    SECRET_KEY,
    ALGORITHM
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

security = HTTPBearer()

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user_data: UserCreate,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Register a new user.
    """

    user, error = register_user(
        db,
        user_data,
        request=request,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error
        )

    return user


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    user_data: UserLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Login user and return JWT token with user details.
    """

    token, error = login_user(
        db,
        user_data
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=error
        )

    # Get user from database
    user = (
        db.query(User)
        .filter(User.email == str(user_data.email).lower())
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    log_activity(
        db,
        user_id=user.user_id,
        action="LOGIN",
        entity_type="AUTH",
        entity_id=user.user_id,
        description=f"Logged in as '{user.email}'.",
        request=request,
    )
    db.commit()

    return {
        "access_token": token["access_token"],
        "token_type": token["token_type"],
        "user": user
    }

@router.get(
    "/me",
    response_model=UserResponse
)
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """
    Get currently logged-in user's details.
    """

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user = (
        db.query(User)
        .filter(User.user_id == int(user_id))
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive"
        )

    return user

@router.post(
    "/profile-image",
    response_model=UserResponse
)
async def upload_profile_image(
    file: UploadFile = File(...),
    request: Request = None,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )
    except JWTError:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user = (
        db.query(User)
        .filter(User.user_id == int(user_id))
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    upload_folder = Path(
        "uploads/profile_images"
    )

    upload_folder.mkdir(
        parents=True,
        exist_ok=True
    )

    extension = Path(
        file.filename
    ).suffix.lower()

    filename = (
        f"user_{user.user_id}_"
        f"{uuid.uuid4().hex}"
        f"{extension}"
    )

    file_path = upload_folder / filename

    contents = await file.read()

    # Maximum 5 MB
    if len(contents) > 5 * 1024 * 1024:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image size must be less than 5 MB."
        )


    with open(file_path, "wb") as buffer:

        buffer.write(contents)

    image_url = (
        f"/uploads/profile_images/{filename}"
    )

    user.profile_image_url = image_url
    log_activity(
        db,
        user_id=user.user_id,
        action="UPDATE",
        entity_type="PROFILE",
        entity_id=user.user_id,
        description="Updated profile image.",
        request=request,
    )

    db.commit()

    db.refresh(user)


    return user