import { useState, useEffect } from 'react'
import { TrendingUp, Hash, Eye, Video, BarChart3, Calendar, Loader2 } from 'lucide-react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

function TrendingTags() {
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTag, setSelectedTag] = useState(null)
  const [tagTrend, setTagTrend] = useState(null)
  const [days, setDays] = useState(7)
  const [trendLoading, setTrendLoading] = useState(false)

  useEffect(() => {
    fetchTrendingTags()
  }, [days])

  const fetchTrendingTags = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/api/tags/trending`, {
        params: { days, limit: 20 }
      })
      setTags(response.data.tags)
    } catch (error) {
      console.error('获取热门标签失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTagTrend = async (tag) => {
    try {
      setTrendLoading(true)
      const response = await axios.get(`${API_BASE_URL}/api/tags/${encodeURIComponent(tag)}/trend`, {
        params: { days: 30 }
      })
      setTagTrend(response.data)
    } catch (error) {
      console.error('获取标签趋势失败:', error)
    } finally {
      setTrendLoading(false)
    }
  }

  const handleTagClick = (tag) => {
    setSelectedTag(tag)
    fetchTagTrend(tag.tag)
  }

  const formatNumber = (num) => {
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const getTrendColor = (score) => {
    if (score >= 0.7) return 'text-red-500'
    if (score >= 0.4) return 'text-orange-500'
    return 'text-yellow-500'
  }

  const getTrendBgColor = (score) => {
    if (score >= 0.7) return 'bg-red-50 border-red-200'
    if (score >= 0.4) return 'bg-orange-50 border-orange-200'
    return 'bg-yellow-50 border-yellow-200'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Hash className="w-7 h-7 text-purple-600" />
            热门标签趋势
          </h2>
          <p className="text-gray-600 mt-1">
            实时监测 YouTube 视频标签热度,发现内容趋势
          </p>
        </div>
        
        {/* 时间范围选择 */}
        <div className="flex gap-2">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                days === d
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {d} 天
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
        </div>
      ) : tags.length === 0 ? (
        <div className="text-center py-20">
          <Hash className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">暂无标签数据</p>
          <p className="text-gray-400 text-sm mt-2">
            浏览一些热门视频后,标签数据将会显示在这里
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 标签列表 */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              热度排行
            </h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {tags.map((tag, index) => (
                <div
                  key={tag.tag}
                  onClick={() => handleTagClick(tag)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-lg ${
                    selectedTag?.tag === tag.tag
                      ? 'border-purple-500 bg-purple-50'
                      : getTrendBgColor(tag.trend_score)
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-gray-400">
                          #{index + 1}
                        </span>
                        <span className="text-lg font-semibold text-gray-800">
                          {tag.tag}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Video className="w-4 h-4" />
                          <span>{tag.video_count} 个视频</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Eye className="w-4 h-4" />
                          <span>{formatNumber(tag.total_views)} 观看</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* 热度分数 */}
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getTrendColor(tag.trend_score)}`}>
                        {(tag.trend_score * 100).toFixed(0)}
                      </div>
                      <div className="text-xs text-gray-500">热度</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 趋势详情 */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              趋势详情
            </h3>
            
            {!selectedTag ? (
              <div className="flex items-center justify-center h-[600px] bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">点击左侧标签查看趋势详情</p>
                </div>
              </div>
            ) : trendLoading ? (
              <div className="flex items-center justify-center h-[600px] bg-gray-50 rounded-xl">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
              </div>
            ) : (
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 border-2 border-purple-200">
                {/* 标签信息 */}
                <div className="mb-6">
                  <h4 className="text-2xl font-bold text-gray-800 mb-2">
                    #{selectedTag.tag}
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="text-xs text-gray-500 mb-1">视频数</div>
                      <div className="text-xl font-bold text-purple-600">
                        {selectedTag.video_count}
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="text-xs text-gray-500 mb-1">总观看</div>
                      <div className="text-xl font-bold text-blue-600">
                        {formatNumber(selectedTag.total_views)}
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="text-xs text-gray-500 mb-1">平均观看</div>
                      <div className="text-xl font-bold text-green-600">
                        {formatNumber(Math.round(selectedTag.avg_views))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 趋势图表 */}
                {tagTrend && tagTrend.history && tagTrend.history.length > 0 ? (
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      30天趋势
                    </h5>
                    <div className="space-y-2">
                      {tagTrend.history.slice(-10).map((item, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="text-xs text-gray-500 w-20">
                            {new Date(item.date).toLocaleDateString('zh-CN', { 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <div 
                                className="bg-purple-500 h-6 rounded transition-all"
                                style={{ 
                                  width: `${Math.max((item.video_count / Math.max(...tagTrend.history.map(h => h.video_count))) * 100, 5)}%` 
                                }}
                              />
                              <span className="text-sm font-medium text-gray-700">
                                {item.video_count}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-8 text-center">
                    <p className="text-gray-500">暂无历史趋势数据</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default TrendingTags
