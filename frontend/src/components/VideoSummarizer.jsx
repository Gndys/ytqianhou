import { useState, useEffect } from 'react'
import { Search, Loader2, ExternalLink, Copy, Check } from 'lucide-react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function VideoSummarizer({ initialUrl = '', onUrlChange }) {
  const [videoUrl, setVideoUrl] = useState(initialUrl)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  // 当 initialUrl 改变时更新 videoUrl
  useEffect(() => {
    if (initialUrl && initialUrl !== videoUrl) {
      setVideoUrl(initialUrl)
      // 清空之前的结果
      setResult(null)
      setError(null)
    }
  }, [initialUrl])

  // 通知父组件 URL 变化
  const handleUrlChange = (newUrl) => {
    setVideoUrl(newUrl)
    if (onUrlChange) {
      onUrlChange(newUrl)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!videoUrl.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await axios.post('/api/summarize', {
        video_url: videoUrl
      })
      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || '处理视频时出错')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (result?.summary) {
      navigator.clipboard.writeText(result.summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="输入 YouTube 视频链接..."
              className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:border-purple-600 focus:outline-none text-lg"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !videoUrl.trim()}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                处理中...
              </>
            ) : (
              '开始总结'
            )}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-6">
          {/* Video Info */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
            <div className="flex gap-4">
              <img
                src={result.thumbnail}
                alt={result.title}
                className="w-40 h-24 object-cover rounded-lg shadow-md"
              />
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-800 mb-2">{result.title}</h2>
                <p className="text-gray-600 mb-2">{result.channel}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>观看: {result.view_count}</span>
                  <span>时长: {result.duration}</span>
                  <a
                    href={`https://www.youtube.com/watch?v=${result.video_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-purple-600 hover:text-purple-700"
                  >
                    <ExternalLink className="w-4 h-4" />
                    观看视频
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">AI 总结</h3>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    复制
                  </>
                )}
              </button>
            </div>
            <div className="p-6 prose prose-lg max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {result.summary}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      )}

      {/* Example URLs */}
      {!result && !loading && (
        <div className="mt-8 p-6 bg-gray-50 rounded-xl">
          <h3 className="font-semibold text-gray-700 mb-3">示例链接:</h3>
          <div className="space-y-2">
            <button
              onClick={() => setVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')}
              className="block w-full text-left px-4 py-2 bg-white rounded-lg hover:bg-purple-50 transition text-sm text-gray-600"
            >
              https://www.youtube.com/watch?v=dQw4w9WgXcQ
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default VideoSummarizer
