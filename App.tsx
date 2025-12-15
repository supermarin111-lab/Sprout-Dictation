import React, { useState, useRef, useEffect } from 'react';
import { PASTORS, INITIAL_PLACEHOLDER, QUICK_TOPICS } from './constants';
import { PastorProfile, GeneratedResponse, SermonContent } from './types';
import PastorCard from './components/PastorCard';
import AudioPlayer from './components/AudioPlayer';
import { generateSermonText, generateSermonAudio, generateSermonImage } from './services/geminiService';

const App: React.FC = () => {
  const [selectedPastor, setSelectedPastor] = useState<PastorProfile>(PASTORS[1]); // Default to Esther
  const [inputText, setInputText] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string>('');
  const [result, setResult] = useState<GeneratedResponse | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Get current date string
  const today = new Date();
  const dateString = today.toLocaleDateString('ko-KR', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric', 
    weekday: 'long' 
  });

  const handleTopicClick = (topic: string) => {
    if (selectedTopic === topic) {
      setSelectedTopic(null); // Deselect
    } else {
      setSelectedTopic(topic);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);

    try {
      const isRandomDaily = !inputText.trim() && !selectedTopic;
      const queryText = [selectedTopic, inputText].filter(Boolean).join(' - ');

      // Step 1: Generate Text
      setLoadingStage('말씀과 설교를 준비하고 있습니다...');
      const sermonContent = await generateSermonText(queryText, isRandomDaily);
      
      // Step 2: Generate Audio and Image in parallel
      setLoadingStage(`${selectedPastor.name} 목사님이 묵상하고 계십니다...`);
      
      // Use the pronunciation field for the audio script
      const fullTextToRead = `
        ${sermonContent.sermonTitle}.
        
        오늘의 말씀입니다. ${sermonContent.scriptureReferencePronunciation}.
        ${sermonContent.scriptureText}
        
        ${sermonContent.sermonBody}
        
        마지막으로 짧은 예화를 나누고 싶습니다.
        ${sermonContent.illustration}
        
        평안한 하루 되시기를 기도합니다.
      `;

      // Parallel execution for speed
      const [audioBase64, imageBase64] = await Promise.all([
        generateSermonAudio(fullTextToRead, selectedPastor.voiceName),
        generateSermonImage(sermonContent.sermonTitle)
      ]);

      setResult({
        content: sermonContent,
        audioBase64: audioBase64,
        imageBase64: imageBase64
      });

    } catch (error) {
      console.error("Generation failed:", error);
      alert("죄송합니다. 말씀을 준비하는 과정에서 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [result]);

  return (
    <div className="min-h-screen bg-[#FDFBF7]">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2 mb-2 md:mb-0">
            <span className="text-3xl">🕊️</span>
            <h1 className="text-2xl font-bold text-stone-800 serif tracking-tight">Daily Grace</h1>
          </div>
          <div className="text-stone-500 font-serif text-sm bg-stone-50 px-3 py-1 rounded-full border border-stone-100">
            {dateString}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 md:py-8 space-y-8 md:space-y-12">
        
        {/* Intro Section */}
        <section className="text-center space-y-4">
          <h2 className="text-2xl md:text-4xl font-bold text-stone-800 serif leading-tight px-2">
            오늘 당신의 마음은 어떠신가요?
          </h2>
          <p className="text-base md:text-lg text-stone-600 max-w-2xl mx-auto px-2">
            주제를 선택하거나 기도 제목을 나누어 주세요. <br className="hidden md:inline" />
            선택하지 않으시면, 오늘의 추천 말씀을 전해드립니다.
          </p>
        </section>

        {/* Input Section */}
        <section className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-stone-100 space-y-6">
          
          {/* Quick Topics */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-3 ml-1">
              설교 주제 선택
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic}
                  onClick={() => handleTopicClick(topic)}
                  className={`px-3 py-2 md:px-4 md:py-2 rounded-full text-sm font-medium transition-all duration-200 border touch-manipulation ${
                    selectedTopic === topic
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-indigo-300 hover:text-indigo-600 active:bg-stone-100'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input */}
          <div>
            <label htmlFor="topic" className="block text-sm font-medium text-stone-700 mb-2 ml-1">
              나만의 고민 / 기도 제목 (선택 사항)
            </label>
            <textarea
              id="topic"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={INITIAL_PLACEHOLDER}
              className="w-full h-32 p-4 rounded-xl border-stone-200 bg-stone-50 text-stone-800 placeholder-stone-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all text-base md:text-lg appearance-none"
            />
          </div>
        </section>

        {/* Pastor Selection */}
        <section>
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-xl font-bold text-stone-800 serif">목사님 선택</h3>
            <span className="text-xs md:text-sm text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
              현재: {selectedPastor.name}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {PASTORS.map((pastor) => (
              <PastorCard
                key={pastor.id}
                pastor={pastor}
                isSelected={selectedPastor.id === pastor.id}
                onSelect={setSelectedPastor}
              />
            ))}
          </div>
        </section>

        {/* Action Button */}
        <div className="flex justify-center sticky bottom-6 z-20 pointer-events-none px-4">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className={`pointer-events-auto w-full md:w-auto px-8 py-4 rounded-full text-lg font-bold shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-3
              ${loading 
                ? 'bg-stone-200 text-stone-500' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-stone-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="truncate max-w-[200px]">{loadingStage}</span>
              </>
            ) : (
              <>
                <span>
                  {!inputText.trim() && !selectedTopic ? '오늘의 말씀 (Random)' : '말씀 듣기'}
                </span>
                <span>✨</span>
              </>
            )}
          </button>
        </div>

        {/* Result Section */}
        {result && (
          <div ref={resultRef} className="animate-fade-in space-y-8 pb-20">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-indigo-50">
              
              {/* Header with Pastor & Audio */}
              <div className="bg-indigo-50 p-6 flex flex-col items-center justify-center border-b border-indigo-100">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-serif text-2xl mb-4 shadow-md ${selectedPastor.avatarColor}`}>
                  {selectedPastor.name.charAt(0)}
                </div>
                <h3 className="text-xl font-bold text-indigo-900 mb-4">{selectedPastor.name}의 메시지</h3>
                <div className="w-full max-w-md">
                   <AudioPlayer audioBase64={result.audioBase64 || null} autoPlay={true} />
                </div>
              </div>

              {/* Generated Image */}
              {result.imageBase64 && (
                <div className="w-full h-auto bg-stone-100 flex items-center justify-center overflow-hidden">
                  <img 
                    src={`data:image/png;base64,${result.imageBase64}`} 
                    alt="Sermon illustration" 
                    className="w-full max-h-[500px] object-cover animate-fade-in"
                  />
                </div>
              )}

              {/* Text Content */}
              <div className="p-6 md:p-12 space-y-10">
                
                {/* Scripture */}
                <div className="text-center space-y-4">
                  <span className="inline-block px-3 py-1 bg-stone-100 text-stone-600 rounded-full text-sm font-medium tracking-wide">
                    오늘의 말씀
                  </span>
                  <blockquote className="serif text-xl md:text-3xl text-stone-800 leading-relaxed italic break-keep">
                    "{result.content.scriptureText}"
                  </blockquote>
                  <p className="text-stone-500 font-medium">— {result.content.scriptureReference}</p>
                </div>

                <hr className="border-stone-100" />

                {/* Sermon */}
                <div className="prose prose-stone max-w-none">
                  <h4 className="text-xl font-bold text-stone-900 mb-4 flex items-center">
                    <span className="bg-indigo-100 text-indigo-800 p-1 rounded mr-2 text-sm">설교</span>
                    {result.content.sermonTitle}
                  </h4>
                  <p className="whitespace-pre-line text-lg leading-loose text-stone-700 break-keep">
                    {result.content.sermonBody}
                  </p>
                </div>

                {/* Illustration */}
                <div className="bg-[#FAF9F6] p-6 rounded-2xl border border-stone-100">
                   <h4 className="text-lg font-bold text-stone-800 mb-3 flex items-center">
                    <span className="mr-2">💡</span> 생각의 창 (실화 예화)
                  </h4>
                  <p className="text-stone-700 leading-relaxed break-keep">
                    {result.content.illustration}
                  </p>
                </div>

              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;