from googleapiclient.discovery import build
from youtube_transcript_api import YouTubeTranscriptApi
from typing import List, Optional, Dict
import re
from datetime import datetime
import isodate
import httplib2
import ssl


class YouTubeService:
    def __init__(self, api_key: str):
        self.api_key = api_key
        # 创建一个忽略 SSL 验证的 HTTP 对象(仅用于开发环境)
        http = httplib2.Http()
        # 或者使用更安全的方式,设置 SSL 上下文
        try:
            self.youtube = build('youtube', 'v3', developerKey=api_key)
        except:
            # 如果失败,尝试禁用 SSL 验证
            http = httplib2.Http(disable_ssl_certificate_validation=True)
            self.youtube = build('youtube', 'v3', developerKey=api_key, http=http)
    
    def extract_video_id(self, url: str) -> Optional[str]:
        """从 YouTube URL 中提取视频 ID"""
        patterns = [
            r'(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)',
            r'youtube\.com\/embed\/([^&\n?#]+)',
            r'youtube\.com\/v\/([^&\n?#]+)'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        
        # 如果已经是视频 ID
        if re.match(r'^[a-zA-Z0-9_-]{11}$', url):
            return url
        
        return None
    
    def get_trending_videos(
        self,
        region_code: str = "US",
        max_results: int = 20,
        category_id: Optional[str] = None
    ) -> List[Dict]:
        """获取热门视频列表"""
        try:
            request_params = {
                'part': 'snippet,contentDetails,statistics',
                'chart': 'mostPopular',
                'regionCode': region_code,
                'maxResults': max_results
            }
            
            if category_id:
                request_params['videoCategoryId'] = category_id
            
            request = self.youtube.videos().list(**request_params)
            response = request.execute()
            
            videos = []
            for item in response.get('items', []):
                video_data = self._parse_video_item(item)
                videos.append(video_data)
            
            return videos
        except Exception as e:
            raise Exception(f"获取热门视频失败: {str(e)}")
    
    def get_video_info(self, video_id: str) -> Optional[Dict]:
        """获取单个视频的详细信息"""
        try:
            request = self.youtube.videos().list(
                part='snippet,contentDetails,statistics',
                id=video_id
            )
            response = request.execute()
            
            if not response.get('items'):
                return None
            
            return self._parse_video_item(response['items'][0])
        except Exception as e:
            raise Exception(f"获取视频信息失败: {str(e)}")
    
    def _parse_video_item(self, item: Dict) -> Dict:
        """解析视频数据"""
        snippet = item['snippet']
        statistics = item.get('statistics', {})
        content_details = item.get('contentDetails', {})
        
        # 解析时长
        duration_iso = content_details.get('duration', 'PT0S')
        duration_seconds = int(isodate.parse_duration(duration_iso).total_seconds())
        duration_formatted = self._format_duration(duration_seconds)
        
        # 格式化观看次数
        view_count = int(statistics.get('viewCount', 0))
        view_count_formatted = self._format_number(view_count)
        
        # 提取标签
        tags = snippet.get('tags', [])
        
        return {
            'video_id': item['id'],
            'title': snippet['title'],
            'channel': snippet['channelTitle'],
            'channel_id': snippet['channelId'],
            'description': snippet.get('description', ''),
            'thumbnail': snippet['thumbnails'].get('high', {}).get('url', ''),
            'published_at': snippet['publishedAt'],
            'duration': duration_formatted,
            'duration_seconds': duration_seconds,
            'view_count': view_count_formatted,
            'view_count_raw': view_count,
            'like_count': int(statistics.get('likeCount', 0)),
            'comment_count': int(statistics.get('commentCount', 0)),
            'tags': tags,
        }
    
    def get_video_transcript(self, video_id: str, languages: List[str] = None) -> Optional[str]:
        """获取视频字幕"""
        if languages is None:
            languages = ['zh-Hans', 'zh-Hant', 'zh-CN', 'zh-TW', 'en']
        
        try:
            import time
            # 添加重试机制
            max_retries = 3
            transcript_data = None
            
            for attempt in range(max_retries):
                try:
                    # 方法1: 直接获取字幕
                    for lang in languages:
                        try:
                            transcript_data = YouTubeTranscriptApi.get_transcript(
                                video_id, 
                                languages=[lang],
                                proxies=None
                            )
                            if transcript_data:
                                print(f"✅ 成功获取 {lang} 字幕")
                                break
                        except Exception as e:
                            error_msg = str(e)
                            if 'No transcripts were found' not in error_msg:
                                print(f"⚠️ 尝试获取 {lang} 字幕时出错: {error_msg[:100]}")
                            continue
                    
                    if transcript_data:
                        break
                    
                    # 方法2: 尝试获取自动生成的英文字幕
                    if not transcript_data:
                        try:
                            transcript_data = YouTubeTranscriptApi.get_transcript(
                                video_id,
                                languages=['en']
                            )
                            if transcript_data:
                                print(f"✅ 成功获取自动生成的英文字幕")
                                break
                        except:
                            pass
                    
                    if transcript_data:
                        break
                        
                except Exception as e:
                    print(f"❌ 第 {attempt + 1} 次尝试失败: {str(e)[:100]}")
                    if attempt < max_retries - 1:
                        time.sleep(1)  # 等待1秒后重试
                        continue
            
            if not transcript_data:
                print(f"❌ 视频 {video_id} 没有可用字幕或无法访问")
                return None
            
            # 合并字幕文本
            full_text = ' '.join([entry['text'] for entry in transcript_data])
            print(f"✅ 字幕总长度: {len(full_text)} 字符")
            return full_text
            
        except Exception as e:
            print(f"❌ 获取字幕失败: {str(e)}")
            return None
    
    def _format_duration(self, seconds: int) -> str:
        """格式化时长"""
        hours = seconds // 3600
        minutes = (seconds % 3600) // 60
        secs = seconds % 60
        
        if hours > 0:
            return f"{hours}:{minutes:02d}:{secs:02d}"
        else:
            return f"{minutes}:{secs:02d}"
    
    def _format_number(self, num: int) -> str:
        """格式化数字(如观看次数)"""
        if num >= 1_000_000_000:
            return f"{num / 1_000_000_000:.1f}B"
        elif num >= 1_000_000:
            return f"{num / 1_000_000:.1f}M"
        elif num >= 1_000:
            return f"{num / 1_000:.1f}K"
        else:
            return str(num)
