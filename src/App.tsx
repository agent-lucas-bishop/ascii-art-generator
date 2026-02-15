import { useState, useRef, useCallback, useEffect } from 'react';
import { renderText, FONTS } from './fonts';
import { imageToAscii } from './imageToAscii';
import type { AsciiResult } from './imageToAscii';
import { toPng } from 'html-to-image';
import './App.css';

type Mode = 'text' | 'image';

function App() {
  const [mode, setMode] = useState<Mode>('text');

  // Text mode
  const [text, setText] = useState('HELLO');
  const [font, setFont] = useState('block');
  const [textOutput, setTextOutput] = useState('');

  // Image mode
  const [imgWidth, setImgWidth] = useState(80);
  const [imgResult, setImgResult] = useState<AsciiResult | null>(null);
  const [colored, setColored] = useState(false);
  const [imgLoaded, setImgLoaded] = useState<HTMLImageElement | null>(null);

  // Shared
  const [copied, setCopied] = useState(false);
  const [textColor, setTextColor] = useState<'green' | 'amber'>('green');
  const termRef = useRef<HTMLDivElement>(null);

  // Generate text ASCII on changes
  useEffect(() => {
    if (mode === 'text') {
      setTextOutput(renderText(text || 'TYPE', font));
    }
  }, [text, font, mode]);

  // Re-generate image ASCII when params change
  useEffect(() => {
    if (mode === 'image' && imgLoaded) {
      setImgResult(imageToAscii(imgLoaded, imgWidth, colored));
    }
  }, [imgWidth, colored, imgLoaded, mode]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      setImgLoaded(img);
      setImgResult(imageToAscii(img, imgWidth, colored));
    };
    img.src = URL.createObjectURL(file);
  }, [imgWidth, colored]);

  const getPlainText = () => {
    if (mode === 'text') return textOutput;
    return imgResult?.plain || '';
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(getPlainText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    const blob = new Blob([getPlainText()], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ascii-art.txt';
    a.click();
  };

  const downloadPng = async () => {
    if (!termRef.current) return;
    const url = await toPng(termRef.current, { backgroundColor: '#0a0a0a' });
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ascii-art.png';
    a.click();
  };

  const colorClass = textColor === 'green' ? 'term-green' : 'term-amber';

  return (
    <div className="app">
      <div className="scanlines" />

      <header>
        <h1 className={colorClass}>
          <span className="blink">▌</span> ASCII ART GENERATOR <span className="blink">▐</span>
        </h1>
        <p className="subtitle">[ TERMINAL v1.0 — ALL CLIENT-SIDE ]</p>
      </header>

      <div className="controls">
        <div className="control-row">
          <div className="mode-toggle">
            <button className={mode === 'text' ? 'active' : ''} onClick={() => setMode('text')}>
              TEXT MODE
            </button>
            <button className={mode === 'image' ? 'active' : ''} onClick={() => setMode('image')}>
              IMAGE MODE
            </button>
          </div>

          <div className="color-toggle">
            <button
              className={textColor === 'green' ? 'active green-btn' : 'green-btn'}
              onClick={() => setTextColor('green')}
            >
              GREEN
            </button>
            <button
              className={textColor === 'amber' ? 'active amber-btn' : 'amber-btn'}
              onClick={() => setTextColor('amber')}
            >
              AMBER
            </button>
          </div>
        </div>

        {mode === 'text' && (
          <div className="control-row">
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Type something..."
              maxLength={20}
              className="text-input"
            />
            <select value={font} onChange={e => setFont(e.target.value)} className="font-select">
              {Object.entries(FONTS).map(([key, f]) => (
                <option key={key} value={key}>{f.name}</option>
              ))}
            </select>
          </div>
        )}

        {mode === 'image' && (
          <div className="control-row image-controls">
            <label className="upload-btn">
              UPLOAD IMAGE
              <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
            </label>
            <div className="slider-group">
              <label>WIDTH: {imgWidth}</label>
              <input
                type="range"
                min={40}
                max={120}
                value={imgWidth}
                onChange={e => setImgWidth(Number(e.target.value))}
              />
            </div>
            <label className="checkbox-label">
              <input type="checkbox" checked={colored} onChange={e => setColored(e.target.checked)} />
              COLOR
            </label>
          </div>
        )}
      </div>

      <div className="terminal-window" ref={termRef}>
        <div className="terminal-titlebar">
          <div className="terminal-dots">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>
          <span className="terminal-title">ascii-art@mainframe:~</span>
        </div>
        <div className={`terminal-body ${colorClass}`}>
          <pre className="ascii-output">
            {mode === 'text' && textOutput}
            {mode === 'image' && imgResult && !colored && imgResult.plain}
            {mode === 'image' && imgResult && colored && (
              imgResult.colored.map((row, y) => (
                <div key={y} className="color-row">
                  {row.map((px, x) => (
                    <span key={x} style={{ color: `rgb(${px.r},${px.g},${px.b})` }}>{px.char}</span>
                  ))}
                </div>
              ))
            )}
            {mode === 'image' && !imgResult && (
              <span className="placeholder">Upload an image to convert to ASCII art...</span>
            )}
          </pre>
          <span className="cursor blink">█</span>
        </div>
      </div>

      <div className="actions">
        <button onClick={copyToClipboard} disabled={!getPlainText()}>
          {copied ? '✓ COPIED' : '⎘ COPY'}
        </button>
        <button onClick={downloadTxt} disabled={!getPlainText()}>
          ↓ .TXT
        </button>
        <button onClick={downloadPng} disabled={!getPlainText()}>
          ↓ .PNG
        </button>
      </div>

      <footer>
        <p>Built with React + TypeScript • All processing happens in your browser</p>
      </footer>
    </div>
  );
}

export default App;
