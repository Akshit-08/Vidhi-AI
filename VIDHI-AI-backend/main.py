import os
from app import app


def main():
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    reload_enabled = os.getenv("RELOAD", "").strip().lower() in ("1", "true", "yes")
    uvicorn.run(app, host="0.0.0.0", port=port, reload=reload_enabled)


if __name__ == "__main__":
    main()
