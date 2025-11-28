from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
from datetime import datetime

from services.youtube_service import YouTubeService
from services.gemini_service import GeminiService
from database.db import Database, SummaryRecord

load_dotenv()

app = FastAPI(title="YouTube Video Summarizer", version="1.0.0")

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 初始化服务
youtube_service = YouTubeService(api_key=os.getenv("YOUTUBE_API_KEY"))
gemini_service = GeminiService(
    api_key=os.getenv("GEMINI_API_KEY"),
    base_url=os.getenv("GEMINI_API_BASE_URL")
)
db = Database()


class VideoSummaryRequest(BaseModel):
    video_url: str


class VideoSummaryResponse(BaseModel):
    video_id: str
    title: str
    channel: str
    thumbnail: str
    duration: str
    view_count: str
    published_at: str
    summary: str
    transcript: Optional[str] = None


class TrendingVideosResponse(BaseModel):
    videos: List[dict]


@app.on_event("startup")
async def startup():
    await db.init_db()


@app.get("/")
async def root():
    return {"message": "YouTube Video Summarizer API", "version": "1.0.0"}


@app.get("/api/trending", response_model=TrendingVideosResponse)
async def get_trending_videos(
    region_code: str = "US",
    max_results: int = 20,
    category_id: Optional[str] = None
):
    """获取 YouTube 热门视频"""
    try:
        videos = youtube_service.get_trending_videos(
            region_code=region_code,
            max_results=max_results,
            category_id=category_id
        )
        
        # 保存视频标签到数据库
        for video in videos:
            if video.get('tags'):
                await db.save_video_tags(
                    video_id=video['video_id'],
                    tags=video['tags'],
                    view_count=video.get('view_count_raw', 0)
                )
        
        return {"videos": videos}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/summarize", response_model=VideoSummaryResponse)
async def summarize_video(request: VideoSummaryRequest):
    """总结指定的 YouTube 视频"""
    try:
        # 提取视频 ID
        video_id = youtube_service.extract_video_id(request.video_url)
        if not video_id:
            raise HTTPException(status_code=400, detail="无效的 YouTube 视频 URL")
        
        # 检查数据库中是否已有总结
        existing_summary = await db.get_summary_by_video_id(video_id)
        if existing_summary:
            return VideoSummaryResponse(**existing_summary)
        
        # 获取视频信息
        video_info = youtube_service.get_video_info(video_id)
        if not video_info:
            raise HTTPException(status_code=404, detail="视频未找到")
        
        # 获取视频字幕
        transcript = youtube_service.get_video_transcript(video_id)
        
        # 如果没有字幕,使用视频描述作为备用
        content_to_summarize = transcript
        content_source = "字幕"
        
        if not transcript:
            description = video_info.get("description", "")
            if description and len(description) > 50:
                content_to_summarize = description
                content_source = "视频描述"
                print(f"⚠️ 字幕不可用,使用视频描述作为总结来源")
            else:
                raise HTTPException(
                    status_code=404, 
                    detail="该视频没有可用的字幕,且视频描述信息不足,无法生成总结"
                )
        
        # 使用 Gemini 生成总结
        summary = await gemini_service.summarize_text(
            text=content_to_summarize,
            video_title=video_info["title"],
            content_source=content_source
        )
        
        # 保存到数据库
        summary_data = {
            "video_id": video_id,
            "title": video_info["title"],
            "channel": video_info["channel"],
            "thumbnail": video_info["thumbnail"],
            "duration": video_info["duration"],
            "view_count": video_info["view_count"],
            "published_at": video_info["published_at"],
            "summary": summary,
            "transcript": content_to_summarize if transcript else None
        }
        
        await db.save_summary(summary_data)
        
        return VideoSummaryResponse(**summary_data)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"处理视频时出错: {str(e)}")


@app.get("/api/history")
async def get_history(limit: int = 50):
    """获取历史总结记录"""
    try:
        history = await db.get_all_summaries(limit=limit)
        return {"history": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/history/{video_id}")
async def delete_history(video_id: str):
    """删除指定的历史记录"""
    try:
        success = await db.delete_summary(video_id)
        if not success:
            raise HTTPException(status_code=404, detail="记录未找到")
        return {"message": "删除成功"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/tags/trending")
async def get_trending_tags(days: int = 7, limit: int = 20):
    """获取热门标签"""
    try:
        tags = await db.get_trending_tags(days=days, limit=limit)
        return {"tags": tags, "days": days}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/tags/{tag}/trend")
async def get_tag_trend(tag: str, days: int = 30):
    """获取指定标签的趋势历史"""
    try:
        history = await db.get_tag_trend_history(tag=tag, days=days)
        return {"tag": tag, "history": history, "days": days}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/tags/{tag}/videos")
async def get_tag_videos(tag: str, limit: int = 10):
    """获取使用某个标签的视频列表"""
    try:
        videos = await db.get_tag_videos(tag=tag, limit=limit)
        return {"tag": tag, "videos": videos}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
