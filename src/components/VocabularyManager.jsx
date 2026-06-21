import { useState, useEffect } from 'react';
import { db } from '../db';
import { Plus, Trash2, Edit2, CheckCircle, Search, Tag as TagIcon } from 'lucide-react';

export default function VocabularyManager() {
  const [vocab, setVocab] = useState([]);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [word, setWord] = useState('');
  const [def, setDef] = useState('');
  const [example, setExample] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    loadVocab();
  }, []);

  const loadVocab = async () => {
    const data = await db.vocabulary.orderBy('id').reverse().toArray();
    setVocab(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!word || !def) return;
    
    await db.vocabulary.add({
      word,
      definition: def,
      exampleSentence: example,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      dateAdded: new Date().toISOString(),
      reviewStatus: 'learning'
    });
    
    setWord(''); setDef(''); setExample(''); setTags('');
    setIsAdding(false);
    loadVocab();
  };

  const deleteWord = async (id) => {
    await db.vocabulary.delete(id);
    loadVocab();
  };

  const toggleStatus = async (item) => {
    const newStatus = item.reviewStatus === 'mastered' ? 'learning' : 'mastered';
    await db.vocabulary.update(item.id, { reviewStatus: newStatus });
    loadVocab();
  };

  const filtered = vocab.filter(v => v.word.toLowerCase().includes(search.toLowerCase()) || (v.tags && v.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))));

  return (
    <div className="main-content">
      <div style={{ display: 'flex', gap: '1rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '0.85rem', color: 'var(--text-secondary)' }} />
          <input 
            className="input" 
            style={{ paddingLeft: '2.5rem' }} 
            placeholder="Search words or tags..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={() => setIsAdding(!isAdding)}>
          <Plus size={18} />
        </button>
      </div>

      {isAdding && (
        <form className="card" onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Word or Phrase</label>
            <input className="input" value={word} onChange={e => setWord(e.target.value)} autoFocus required />
          </div>
          <div className="input-group">
            <label className="input-label">Definition / Translation</label>
            <input className="input" value={def} onChange={e => setDef(e.target.value)} required />
          </div>
          <div className="input-group">
            <label className="input-label">Example Sentence (Optional)</label>
            <input className="input" value={example} onChange={e => setExample(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Tags (comma separated)</label>
            <input className="input" value={tags} onChange={e => setTags(e.target.value)} placeholder="e.g. verbs, travel, hard" />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">Save Word</button>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="vocab-list">
        {filtered.map(item => (
          <div key={item.id} className="vocab-item">
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="vocab-word">{item.word}</span>
                {item.reviewStatus === 'mastered' && <CheckCircle size={14} color="var(--success-color)" />}
              </div>
              <div className="vocab-def">{item.definition}</div>
              {item.exampleSentence && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                  "{item.exampleSentence}"
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                {item.tags?.map(t => (
                  <span key={t} className="tag"><TagIcon size={10} style={{ marginRight: '0.2rem'}}/>{t}</span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button className="btn btn-secondary btn-icon" onClick={() => toggleStatus(item)} title="Mark as Mastered">
                <CheckCircle size={16} color={item.reviewStatus === 'mastered' ? 'var(--success-color)' : 'currentColor'} />
              </button>
              <button className="btn btn-danger btn-icon" onClick={() => deleteWord(item.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && !isAdding && (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            No vocabulary found. Click + to add your first word!
          </div>
        )}
      </div>
    </div>
  );
}
