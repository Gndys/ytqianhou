import { useState, useEffect } from 'react'
import { Trash2, ExternalLink, Loader2, Calendar, ChevronDown, ChevronUp, Eye, X, Sparkles } from 'lucide-react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function HistoryPanel({ onSummarize }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedItems, setExpandedItems] = useState(new Set())
  const [selectedItem, setSelectedItem] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get('/api/history')
      setHistory(response.data.history)
    } catch (err) {
      setError(err.response?.data?.detail || '获取历史记录失败')
    } finally {
      setLoading(false)
    }
  }

  const deleteRecord = async (videoId) => {
    if (!confirm('确定要删除这条记录吗?')) return

    try {
      await axios.delete(`/api/history/${videoId}`)
      setHistory(history.filter(item => item.video_id !== videoId))
    } catch (err) {
      alert('删除失败: ' + (err.response?.data?.detail || '未知错误'))
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const toggleExpand = (videoId) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(videoId)) {
      newExpanded.delete(videoId)
    } else {
      newExpanded.add(videoId)
    }
    setExpandedItems(newExpanded)
  }

  const openDetailModal = (item) => {
    setSelectedItem(item)
  }

  const closeDetailModal = () => {
    setSelectedItem(null)
  }

  const handleResummarize = (videoId) => {
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`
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
          onClick={fetchHistory}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
        >
          重试
        </button>
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">暂无历史记录</p>
      </div>
    )
  }

  const isExpanded = (videoId) => expandedItems.has(videoId)

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">历史记录</h2>
          <span className="text-gray-500">共 {history.length} 条记录</span>
        </div>

        {history.map((item) => (
          <div
            key={item.video_id}
            className="bg-white rounded-xl border-2 border-gray-200 p-4 hover:border-purple-300 transition"
          >
            <div className="flex gap-4">
              {/* Thumbnail */}
              <a
                href={`https://www.youtube.com/watch?v=${item.video_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-32 h-20 object-cover rounded-lg shadow-sm cursor-pointer hover:opacity-80 hover:scale-105 transition"
                />
              </a>

              {/* Info */}
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 mb-1 line-clamp-1">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">{item.channel}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(item.created_at)}
                  </div>
                  <span>观看: {item.view_count}</span>
                  <span>时长: {item.duration}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleResummarize(item.video_id)}
                  className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition text-sm whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  重新总结
                </button>
                <button
                  onClick={() => openDetailModal(item)}
                  className="flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition text-sm whitespace-nowrap"
                >
                  <Eye className="w-4 h-4" />
                  详情
                </button>
                <button
                  onClick={() => deleteRecord(item.video_id)}
                  className="flex items-center gap-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" />
                  删除
                </button>
              </div>
            </div>

            {/* Summary Preview with Expand/Collapse */}
            {item.summary && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className={`text-sm text-gray-600 ${isExpanded(item.video_id) ? '' : 'line-clamp-2'}`}>
                  {item.summary}
                </div>
                <button
                  onClick={() => toggleExpand(item.video_id)}
                  className="mt-2 flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {isExpanded(item.video_id) ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      收起
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      展开查看更多
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">视频总结详情</h3>
              <button
                onClick={closeDetailModal}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Video Info */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200 mb-6">
                <div className="flex gap-4">
                  <img
                    src={selectedItem.thumbnail}
                    alt={selectedItem.title}
                    className="w-40 h-24 object-cover rounded-lg shadow-md"
                  />
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">{selectedItem.title}</h2>
                    <p className="text-gray-600 mb-2">{selectedItem.channel}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>观看: {selectedItem.view_count}</span>
                      <span>时长: {selectedItem.duration}</span>
                      <a
                        href={`https://www.youtube.com/watch?v=${selectedItem.video_id}`}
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
              <div className="prose prose-lg max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {selectedItem.summary}
                </ReactMarkdown>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={closeDetailModal}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                关闭
              </button>
              <a
                href={`https://www.youtube.com/watch?v=${selectedItem.video_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                观看视频
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default HistoryPanel
