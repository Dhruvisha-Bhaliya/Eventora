EVENT_CAPABILITIES = {
    "WORKSHOP": {
        "registration": True,
        "payment": True,
        "ticket": True,
        "qr": True,
        "attendance": True,
        "waitlist": True,
    },

    "CONFERENCE": {
        "registration": True,
        "payment": True,
        "ticket": True,
        "qr": True,
        "attendance": True,
        "waitlist": True,
    },

    "SEMINAR": {
        "registration": True,
        "payment": True,
        "ticket": True,
        "qr": True,
        "attendance": True,
        "waitlist": True,
    },

    "HEALTHCARE": {
        "registration": True,
        "payment": False,
        "ticket": False,
        "qr": False,
        "attendance": True,
        "waitlist": False,
    },

    "WEDDING": {
        "registration": True,
        "payment": False,
        "ticket": False,
        "qr": False,
        "attendance": False,
        "waitlist": False,
    },

    "BIRTHDAY": {
        "registration": True,
        "payment": False,
        "ticket": False,
        "qr": False,
        "attendance": False,
        "waitlist": False,
    },

    "SOCIAL": {
        "registration": True,
        "payment": False,
        "ticket": False,
        "qr": False,
        "attendance": False,
        "waitlist": False,
    },

    "OTHER": {
        "registration": True,
        "payment": False,
        "ticket": False,
        "qr": False,
        "attendance": False,
        "waitlist": False,
    },
}


def get_event_capabilities(event_type: str):
    event_type = event_type.upper()

    return EVENT_CAPABILITIES.get(
        event_type,
        EVENT_CAPABILITIES["OTHER"]
    )