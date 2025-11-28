from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, String, Integer, Text, DateTime, select, func, Float
from datetime import datetime, timedelta
from typing import Optional, List, Dict
import os

Base = declarative_base()


class SummaryRecord(Base):
    __tablename__ = "summaries"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    video_id = Column(String(20), unique=True, nullable=False, index=True)
    title = Column(String(500), nullable=False)
    channel = Column(String(200), nullable=False)
    thumbnail = Column(String(500))
    duration = Column(String(20))
    view_count = Column(String(50))
    published_at = Column(String(50))
    summary = Column(Text, nullable=False)
    transcript = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class VideoTag(Base):
    """视频标签记录表"""
    __tablename__ = "video_tags"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    video_id = Column(String(20), nullable=False, index=True)
    tag = Column(String(100), nullable=False, index=True)
    view_count = Column(Integer, default=0)  # 视频观看数
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class TagTrend(Base):
    """标签趋势统计表"""
    __tablename__ = "tag_trends"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    tag = Column(String(100), nullable=False, index=True)
    video_count = Column(Integer, default=0)  # 使用该标签的视频数
    total_views = Column(Integer, default=0)  # 总观看数
    avg_views = Column(Float, default=0.0)  # 平均观看数
    trend_score = Column(Float, default=0.0)  # 趋势分数
    date = Column(DateTime, default=datetime.utcnow, index=True)  # 统计日期


class Database:
    def __init__(self, db_url: Optional[str] = None):
        if db_url is None:
            db_url = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./youtube_summary.db")
        
        self.engine = create_async_engine(db_url, echo=False)
        self.async_session = async_sessionmaker(
            self.engine, class_=AsyncSession, expire_on_commit=False
        )
    
    async def init_db(self):
        """初始化数据库表"""
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    
    async def save_summary(self, data: Dict) -> SummaryRecord:
        """保存视频总结"""
        async with self.async_session() as session:
            # 检查是否已存在
            result = await session.execute(
                select(SummaryRecord).where(SummaryRecord.video_id == data['video_id'])
            )
            existing = result.scalar_one_or_none()
            
            if existing:
                # 更新现有记录
                for key, value in data.items():
                    setattr(existing, key, value)
                existing.created_at = datetime.utcnow()
                await session.commit()
                return existing
            else:
                # 创建新记录
                record = SummaryRecord(**data)
                session.add(record)
                await session.commit()
                return record
    
    async def get_summary_by_video_id(self, video_id: str) -> Optional[Dict]:
        """根据视频 ID 获取总结"""
        async with self.async_session() as session:
            result = await session.execute(
                select(SummaryRecord).where(SummaryRecord.video_id == video_id)
            )
            record = result.scalar_one_or_none()
            
            if record:
                return {
                    "video_id": record.video_id,
                    "title": record.title,
                    "channel": record.channel,
                    "thumbnail": record.thumbnail,
                    "duration": record.duration,
                    "view_count": record.view_count,
                    "published_at": record.published_at,
                    "summary": record.summary,
                    "transcript": record.transcript,
                    "created_at": record.created_at.isoformat()
                }
            return None
    
    async def get_all_summaries(self, limit: int = 50) -> List[Dict]:
        """获取所有总结记录"""
        async with self.async_session() as session:
            result = await session.execute(
                select(SummaryRecord)
                .order_by(SummaryRecord.created_at.desc())
                .limit(limit)
            )
            records = result.scalars().all()
            
            return [
                {
                    "video_id": record.video_id,
                    "title": record.title,
                    "channel": record.channel,
                    "thumbnail": record.thumbnail,
                    "duration": record.duration,
                    "view_count": record.view_count,
                    "published_at": record.published_at,
                    "summary": record.summary,
                    "created_at": record.created_at.isoformat()
                }
                for record in records
            ]
    
    async def delete_summary(self, video_id: str) -> bool:
        """删除总结记录"""
        async with self.async_session() as session:
            result = await session.execute(
                select(SummaryRecord).where(SummaryRecord.video_id == video_id)
            )
            record = result.scalar_one_or_none()
            
            if record:
                await session.delete(record)
                await session.commit()
                return True
            return False
    
    async def save_video_tags(self, video_id: str, tags: List[str], view_count: int):
        """保存视频标签"""
        async with self.async_session() as session:
            for tag in tags:
                # 检查是否已存在
                result = await session.execute(
                    select(VideoTag).where(
                        VideoTag.video_id == video_id,
                        VideoTag.tag == tag
                    )
                )
                existing = result.scalar_one_or_none()
                
                if not existing:
                    video_tag = VideoTag(
                        video_id=video_id,
                        tag=tag,
                        view_count=view_count
                    )
                    session.add(video_tag)
            
            await session.commit()
    
    async def get_trending_tags(self, days: int = 7, limit: int = 20) -> List[Dict]:
        """获取热门标签"""
        async with self.async_session() as session:
            # 计算时间范围
            since_date = datetime.utcnow() - timedelta(days=days)
            
            # 查询标签统计
            result = await session.execute(
                select(
                    VideoTag.tag,
                    func.count(VideoTag.video_id).label('video_count'),
                    func.sum(VideoTag.view_count).label('total_views'),
                    func.avg(VideoTag.view_count).label('avg_views')
                )
                .where(VideoTag.created_at >= since_date)
                .group_by(VideoTag.tag)
                .order_by(func.count(VideoTag.video_id).desc())
                .limit(limit)
            )
            
            tags = []
            for row in result:
                tags.append({
                    'tag': row.tag,
                    'video_count': row.video_count,
                    'total_views': int(row.total_views or 0),
                    'avg_views': float(row.avg_views or 0),
                    'trend_score': self._calculate_trend_score(
                        row.video_count, 
                        int(row.total_views or 0)
                    )
                })
            
            return tags
    
    async def get_tag_trend_history(self, tag: str, days: int = 30) -> List[Dict]:
        """获取标签的历史趋势"""
        async with self.async_session() as session:
            since_date = datetime.utcnow() - timedelta(days=days)
            
            # 按天统计
            result = await session.execute(
                select(
                    func.date(VideoTag.created_at).label('date'),
                    func.count(VideoTag.video_id).label('video_count'),
                    func.sum(VideoTag.view_count).label('total_views')
                )
                .where(
                    VideoTag.tag == tag,
                    VideoTag.created_at >= since_date
                )
                .group_by(func.date(VideoTag.created_at))
                .order_by(func.date(VideoTag.created_at))
            )
            
            history = []
            for row in result:
                history.append({
                    'date': str(row.date),
                    'video_count': row.video_count,
                    'total_views': int(row.total_views or 0)
                })
            
            return history
    
    async def get_tag_videos(self, tag: str, limit: int = 10) -> List[Dict]:
        """获取使用某个标签的视频列表"""
        async with self.async_session() as session:
            result = await session.execute(
                select(VideoTag)
                .where(VideoTag.tag == tag)
                .order_by(VideoTag.view_count.desc())
                .limit(limit)
            )
            
            videos = []
            for record in result.scalars():
                videos.append({
                    'video_id': record.video_id,
                    'tag': record.tag,
                    'view_count': record.view_count,
                    'created_at': record.created_at.isoformat()
                })
            
            return videos
    
    def _calculate_trend_score(self, video_count: int, total_views: int) -> float:
        """计算趋势分数 (综合视频数量和观看数)"""
        # 简单的加权计算: 视频数量权重 0.4, 观看数权重 0.6
        normalized_count = min(video_count / 100, 1.0)  # 归一化到 0-1
        normalized_views = min(total_views / 10000000, 1.0)  # 归一化到 0-1
        return round(normalized_count * 0.4 + normalized_views * 0.6, 3)
