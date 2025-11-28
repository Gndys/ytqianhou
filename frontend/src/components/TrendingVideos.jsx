import { useState, useEffect } from 'react'
import { Play, Eye, Clock, TrendingUp, Loader2, Sparkles, Copy, Check } from 'lucide-react'
import axios from 'axios'

function TrendingVideos({ onSummarize }) {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [regionCode, setRegionCode] = useState('US')
  const [copiedVideoId, setCopiedVideoId] = useState(null)

  const regions = [
    { code: 'US', name: '美国' },
    { code: 'JP', name: '日本' },
    { code: 'KR', name: '韩国' },
    { code: 'GB', name: '英国' },
    { code: 'CA', name: '加拿大' },
    { code: 'AU', name: '澳大利亚' },
    { code: 'DE', name: '德国' },
    { code: 'FR', name: '法国' },
    { code: 'IN', name: '印度' },
    { code: 'BR', name: '巴西' },
  ]

  useEffect(() => {
    fetchTrendingVideos()
  }, [regionCode])

  const fetchTrendingVideos = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get(`/api/trending?region_code=${regionCode}&max_results=20`)
      setVideos(response.data.videos)
    } catch (err) {
      setError(err.response?.data?.detail || '获取热门视频失败')
    } finally {
      setLoading(false)
    }
  }

  const openVideo = (videoId) => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank')
  }

  const handleSummarize = (videoId) => {
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`
    // 复制到剪贴板
    navigator.clipboard.writeText(videoUrl).then(() => {
      setCopiedVideoId(videoId)
      setTimeout(() => setCopiedVideoId(null), 2000)
    })
    // 调用父组件的回调,切换到总结页面并填入 URL
    if (onSummarize) {
      onSummarize(videoUrl)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-purple-600 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 text-lg mb-4">{error}</p>
        <button
          onClick={fetchTrendingVideos}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
        >
          重试
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Region Selector */}
      <div className="mb-6 flex items-center gap-4">
        <TrendingUp className="w-6 h-6 text-purple-600" />
        <span className="font-semibold text-gray-700">选择地区:</span>
        <div className="flex gap-2 flex-wrap">
          {regions.map((region) => (
            <button
              key={region.code}
              onClick={() => setRegionCode(region.code)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                regionCode === region.code
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {region.name}
            </button>
          ))}
        </div>
      </div>

      {/* Videos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <div
            key={video.video_id}
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all group"
          >
            {/* Thumbnail */}
            <div 
              className="relative cursor-pointer"
              onClick={() => openVideo(video.video_id)}
            >
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                <Play className="w-16 h-16 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-sm flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {video.duration}
              </div>
            </div>

            {/* Info */}
            <div className="p-4">
              <h3 
                className="font-semibold text-gray-800 line-clamp-2 mb-2 cursor-pointer hover:text-purple-600 transition"
                onClick={() => openVideo(video.video_id)}
              >
                {video.title}
              </h3>
              <p className="text-sm text-gray-600 mb-3">{video.channel}</p>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Eye className="w-4 h-4" />
                  {video.view_count}
                </div>
              </div>
              
              {/* Action Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleSummarize(video.video_id)
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
              >
                {copiedVideoId === video.video_id ? (
                  <>
                    <Check className="w-4 h-4" />
                    已复制并跳转
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    AI 总结
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TrendingVideos
