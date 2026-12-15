from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password
)

from app.models.users import User
from app.services.activity_log_service import log_activity

from app.schemas.user import (
    UserCreate,
    UserLogin
)


def register_user(
    db: Session,
    user_data: UserCreate,
    request=None,
):
    """
    Register a new user.
    Role must match the email domain.
    """

    # Convert email to lowercase
    email = str(user_data.email).lower()

    # Check email domain and selected role
    if email.endswith("@eventora.com"):

        if user_data.role.value != "ORGANIZER":
            return None, (
                "Warning: @eventora.com email addresses "
                "can only register as Organizer."
            )

    elif email.endswith("@gmail.com"):

        if user_data.role.value != "ATTENDEE":
            return None, (
                "Warning: @gmail.com email addresses "
                "can only register as Attendee."
            )

    else:
        return None, (
            "Please use an @eventora.com email for Organizer "
            "or a @gmail.com email for Attendee."
        )

    # Check whether email already exists
    existing_user = (
        db.query(User)
        .filter(User.email == email)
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

    # Create user
    new_user = User(
        full_name=user_data.full_name,
        email=email,
        password_hash=hashed_password,
        phone=user_data.phone,
        role=user_data.role.value,
        is_active=True
    )

    # Save user
    db.add(new_user)
    db.flush()
    log_activity(
        db,
        user_id=new_user.user_id,
        action="CREATE",
        entity_type="USER",
        entity_id=new_user.user_id,
        description=f"Registered account for '{new_user.email}'.",
        request=request,
    )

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

    # Convert email to lowercase
    email = str(user_data.email).lower()

    # Find user by email
    user = (
        db.query(User)
        .filter(User.email == email)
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