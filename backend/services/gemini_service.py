import httpx
from typing import Optional


class GeminiService:
    def __init__(self, api_key: str, base_url: str = "https://api.apimart.ai/v1"):
        self.api_key = api_key
        self.base_url = base_url.rstrip('/')
        self.model = "gemini-3-pro-preview"
    
    async def summarize_text(self, text: str, video_title: str = "", content_source: str = "字幕") -> str:
        """使用 Gemini API 总结文本"""
        try:
            # 构建提示词
            prompt = self._build_summary_prompt(text, video_title, content_source)
            
            # 调用 Gemini API
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": self.model,
                        "messages": [
                            {
                                "role": "user",
                                "content": prompt
                            }
                        ],
                        "temperature": 0.7,
                        "max_tokens": 2000
                    }
                )
                
                response.raise_for_status()
                result = response.json()
                
                # 提取总结内容
                summary = result['choices'][0]['message']['content']
                return summary.strip()
                
        except httpx.HTTPStatusError as e:
            raise Exception(f"Gemini API 请求失败: {e.response.status_code} - {e.response.text}")
        except Exception as e:
            raise Exception(f"生成总结时出错: {str(e)}")
    
    def _build_summary_prompt(self, text: str, video_title: str = "", content_source: str = "字幕") -> str:
        """构建总结提示词"""
        title_part = f"视频标题: {video_title}\n\n" if video_title else ""
        source_note = f"(注: 以下内容来自视频{content_source})" if content_source != "字幕" else ""
        
        prompt = f"""请对以下 YouTube 视频的内容进行详细总结。

{title_part}{source_note}
内容:
{text}

请按照以下格式提供总结:

## 📝 视频概述
[用 2-3 句话概括视频的主要内容]

## 🎯 核心要点
[列出 3-5 个关键要点,使用项目符号]

## 💡 详细内容
[分段详细说明视频的主要内容,保持逻辑清晰]

## ✨ 总结
[用 1-2 句话总结视频的价值和适合观看的人群]

请用中文回复,内容要准确、简洁、有条理。"""
        
        return prompt
