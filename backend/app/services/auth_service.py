from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password
)

from app.models.users import User

from app.schemas.user import (
    UserCreate,
    UserLogin
)


def register_user(
    db: Session,
    user_data: UserCreate
):
    """
    Register a new user.
    """

    # Check whether email already exists
    existing_user = (
        db.query(User)
        .filter(User.email == user_data.email)
        .first()
    )

    if existing_user:
        return None, "Email already registered"

    # Check whether phone already exists
    if user_data.phone:

        existing_phone = (
            db.query(User)
            .filter(User.phone == user_data.phone)
            .first()
        )

        if existing_phone:
            return None, "Phone number already registered"

    # Hash password
    hashed_password = hash_password(
        user_data.password
    )

    # Create user object
    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        password_hash=hashed_password,
        phone=user_data.phone,
        role=user_data.role.value,
        is_active=True
    )

    # Save user to database
    db.add(new_user)

    db.commit()

    db.refresh(new_user)

    return new_user, None


def login_user(
    db: Session,
    user_data: UserLogin
):
    """
    Login an existing user.
    """

    # Find user by email
    user = (
        db.query(User)
        .filter(User.email == user_data.email)
        .first()
    )

    if not user:
        return None, "Invalid email or password"

    # Check account status
    if not user.is_active:
        return None, "User account is inactive"

    # Verify password
    password_valid = verify_password(
        user_data.password,
        user.password_hash
    )

    if not password_valid:
        return None, "Invalid email or password"

    # Create JWT token
    access_token = create_access_token({
        "sub": str(user.user_id),
        "role": user.role
    })

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }, None