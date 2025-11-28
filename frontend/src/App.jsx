import { useState } from 'react'
import { TrendingUp, Search, History, Sparkles, Hash } from 'lucide-react'
import TrendingVideos from './components/TrendingVideos'
import VideoSummarizer from './components/VideoSummarizer'
import HistoryPanel from './components/HistoryPanel'
import TrendingTags from './components/TrendingTags'

function App() {
  const [activeTab, setActiveTab] = useState('trending')
  const [videoUrlToSummarize, setVideoUrlToSummarize] = useState('')

  const handleSummarizeVideo = (videoUrl) => {
    setVideoUrlToSummarize(videoUrl)
    setActiveTab('summarize')
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-yellow-300" />
            <h1 className="text-5xl font-bold text-white">
              YouTube 视频总结工具
            </h1>
          </div>
          <p className="text-white/80 text-lg">
            使用 AI 智能总结 YouTube 视频内容,快速获取核心信息
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-2 mb-6 shadow-xl">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('trending')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-medium transition-all ${
                activeTab === 'trending'
                  ? 'bg-white text-purple-600 shadow-lg'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              热门视频
            </button>
            <button
              onClick={() => setActiveTab('summarize')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-medium transition-all ${
                activeTab === 'summarize'
                  ? 'bg-white text-purple-600 shadow-lg'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Search className="w-5 h-5" />
              视频总结
            </button>
            <button
              onClick={() => setActiveTab('tags')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-medium transition-all ${
                activeTab === 'tags'
                  ? 'bg-white text-purple-600 shadow-lg'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Hash className="w-5 h-5" />
              热门标签
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-medium transition-all ${
                activeTab === 'history'
                  ? 'bg-white text-purple-600 shadow-lg'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <History className="w-5 h-5" />
              历史记录
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-6">
          {activeTab === 'trending' && <TrendingVideos onSummarize={handleSummarizeVideo} />}
          {activeTab === 'summarize' && <VideoSummarizer initialUrl={videoUrlToSummarize} onUrlChange={setVideoUrlToSummarize} />}
          {activeTab === 'tags' && <TrendingTags />}
          {activeTab === 'history' && <HistoryPanel onSummarize={handleSummarizeVideo} />}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-white/60 text-sm">
          <p>Powered by YouTube Data API v3 & Gemini AI</p>
        </div>
      </div>
    </div>
  )
}

export default App
