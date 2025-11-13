# app.py
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from datetime import date

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 啟動：載模型、開 DB 連線
    try:
        yield
    finally:
        try:
            app.state.db.close()
        except Exception:
            pass

app = FastAPI(lifespan=lifespan)



# 掛載 /static => ./web 目錄
app.mount("/", StaticFiles(directory="web", html=True), name="web")