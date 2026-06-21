import { useState, useEffect, useRef } from 'react';
import { db } from '../db';
import { Mic, Square, Play, RotateCcw, Save } from 'lucide-react';

export default function PracticeSession() {
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  
  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [recordTime, setRecordTime] = useState(0);
  
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const timer = useRef(null);

  useEffect(() => {
    async function initPractice() {
      // Get learning words, pick up to 10 random ones
      let allWords = await db.vocabulary.where('reviewStatus').equals('learning').toArray();
      if (allWords.length === 0) {
        allWords = await db.vocabulary.toArray(); // Fallback if none in 'learning'
      }
      
      const shuffled = allWords.sort(() => 0.5 - Math.random());
      setWords(shuffled.slice(0, 10));
    }
    initPractice();
  }, []);

  const currentWord = words[currentIndex];

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      
      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunks.current.push(e.data);
        }
      };
      
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      setRecordTime(0);
      setAudioUrl(null);
      setAudioBlob(null);
      
      timer.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);
      
    } catch (err) {
      alert("Microphone access is required for practice.");
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      clearInterval(timer.current);
    }
  };

  const saveSession = async () => {
    if (!audioBlob) return;
    
    await db.sessions.add({
      date: new Date().toISOString(),
      duration: recordTime,
      audioBlob: audioBlob
    });
    
    // Move to next word
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordTime(0);
    setFlipped(false);
    if (currentIndex < words.length - 1) {
      setCurrentIndex(curr => curr + 1);
    } else {
      alert("Practice complete for today!");
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (words.length === 0) {
    return (
      <div className="main-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Add some vocabulary first to start practicing!</p>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
        Flashcard {currentIndex + 1} of {words.length}
      </div>

      <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
        <div className="flashcard-inner">
          <div className="flashcard-front">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{currentWord?.word}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Tap to reveal translation</p>
          </div>
          <div className="flashcard-back">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--primary-color)' }}>{currentWord?.definition}</h3>
            {currentWord?.exampleSentence && (
              <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>"{currentWord.exampleSentence}"</p>
            )}
            <div style={{ marginTop: '2rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Tags: {currentWord?.tags?.join(', ') || 'None'}
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h3 className="card-title">Pronunciation Practice</h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '2rem 0', width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
          {!isRecording && !audioUrl && (
            <button className="record-btn" onClick={startRecording}>
              <Mic size={32} />
            </button>
          )}
          
          {isRecording && (
            <button className="record-btn recording" onClick={stopRecording}>
              <Square size={32} />
            </button>
          )}

          {audioUrl && !isRecording && (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '100%' }}>
              <button className="btn btn-secondary btn-icon" onClick={() => { setAudioUrl(null); setAudioBlob(null); setRecordTime(0); }} title="Record Again">
                <RotateCcw size={24} />
              </button>
              <audio src={audioUrl} controls style={{ height: '40px', maxWidth: '100%' }} />
            </div>
          )}
        </div>

        <div style={{ fontSize: '1.25rem', fontFamily: 'monospace', marginBottom: '1rem' }}>
          {formatTime(recordTime)}
        </div>

        {audioBlob && (
          <button className="btn btn-primary" onClick={saveSession} style={{ width: '100%' }}>
            <Save size={18} /> Save Session & Next
          </button>
        )}
      </div>
    </div>
  );
}
