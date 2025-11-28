#!/usr/bin/env python3
"""测试 YouTube 和 Gemini API 连接"""

import os
from dotenv import load_dotenv
from services.youtube_service import YouTubeService
from services.gemini_service import GeminiService
import asyncio

load_dotenv()

def test_youtube_api():
    """测试 YouTube API"""
    print("=" * 50)
    print("测试 YouTube API")
    print("=" * 50)
    
    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key:
        print("❌ 错误: YOUTUBE_API_KEY 未设置")
        return False
    
    print(f"✅ API Key: {api_key[:20]}...")
    
    try:
        youtube = YouTubeService(api_key)
        
        # 测试获取热门视频
        print("\n测试获取热门视频...")
        videos = youtube.get_trending_videos(region_code="US", max_results=2)
        print(f"✅ 成功获取 {len(videos)} 个视频")
        
        if videos:
            video = videos[0]
            print(f"\n第一个视频:")
            print(f"  标题: {video['title']}")
            print(f"  频道: {video['channel']}")
            print(f"  观看: {video['view_count']}")
            
            # 测试获取字幕
            print(f"\n测试获取字幕 (视频ID: {video['video_id']})...")
            transcript = youtube.get_video_transcript(video['video_id'])
            
            if transcript:
                print(f"✅ 成功获取字幕 (长度: {len(transcript)} 字符)")
                print(f"  前100字符: {transcript[:100]}...")
            else:
                print("⚠️  该视频没有可用字幕")
                
                # 尝试另一个已知有字幕的视频
                print("\n尝试测试视频: dQw4w9WgXcQ")
                test_transcript = youtube.get_video_transcript("dQw4w9WgXcQ")
                if test_transcript:
                    print(f"✅ 测试视频字幕获取成功 (长度: {len(test_transcript)} 字符)")
                else:
                    print("❌ 测试视频也无法获取字幕")
        
        return True
        
    except Exception as e:
        print(f"❌ 错误: {str(e)}")
        import traceback
        traceback.print_exc()
        return False


async def test_gemini_api():
    """测试 Gemini API"""
    print("\n" + "=" * 50)
    print("测试 Gemini API")
    print("=" * 50)
    
    api_key = os.getenv("GEMINI_API_KEY")
    base_url = os.getenv("GEMINI_API_BASE_URL")
    
    if not api_key:
        print("❌ 错误: GEMINI_API_KEY 未设置")
        return False
    
    if not base_url:
        print("❌ 错误: GEMINI_API_BASE_URL 未设置")
        return False
    
    print(f"✅ API Key: {api_key[:20]}...")
    print(f"✅ Base URL: {base_url}")
    
    try:
        gemini = GeminiService(api_key, base_url)
        
        # 测试简单的总结
        print("\n测试 AI 总结功能...")
        test_text = "This is a test video about artificial intelligence and machine learning. It covers basic concepts and applications."
        
        summary = await gemini.summarize_text(test_text, "Test Video")
        print(f"✅ 成功生成总结")
        print(f"\n总结内容:\n{summary}")
        
        return True
        
    except Exception as e:
        print(f"❌ 错误: {str(e)}")
        import traceback
        traceback.print_exc()
        return False


def main():
    print("\n🔍 YouTube 视频总结工具 - API 测试\n")
    
    # 检查 .env 文件
    if not os.path.exists(".env"):
        print("❌ 错误: .env 文件不存在")
        print("请创建 .env 文件并添加必要的 API Keys")
        return
    
    # 测试 YouTube API
    youtube_ok = test_youtube_api()
    
    # 测试 Gemini API
    gemini_ok = asyncio.run(test_gemini_api())
    
    # 总结
    print("\n" + "=" * 50)
    print("测试总结")
    print("=" * 50)
    print(f"YouTube API: {'✅ 正常' if youtube_ok else '❌ 失败'}")
    print(f"Gemini API: {'✅ 正常' if gemini_ok else '❌ 失败'}")
    
    if youtube_ok and gemini_ok:
        print("\n🎉 所有 API 测试通过!应用可以正常使用。")
    else:
        print("\n⚠️  部分 API 测试失败,请检查配置。")


if __name__ == "__main__":
    main()
