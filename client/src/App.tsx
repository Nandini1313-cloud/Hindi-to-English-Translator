import { useState, type FormEvent } from "react";

const MAX_LENGTH = 3000;

function App() {
  const [hindiText, setHindiText] = useState("");
  const [englishText, setEnglishText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function translate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCopied(false);

    if (!hindiText.trim()) {
      setError("Please enter Hindi text to translate.");
      return;
    }

    setIsLoading(true);
    setEnglishText("");

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: hindiText }),
      });
      const data = (await response.json()) as { translation?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Unable to translate the text.");
      }
      setEnglishText(data.translation || "");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to translate the text.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyTranslation() {
    if (!englishText) return;
    await navigator.clipboard.writeText(englishText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function clearText() {
    setHindiText("");
    setEnglishText("");
    setError("");
  }

  return (
    <main className="page">
      <section className="translator-card" aria-labelledby="page-title">
        <header className="header">
          <div className="brand-mark" aria-hidden="true">अ</div>
          <div>
            <p className="eyebrow">AI TRANSLATOR</p>
            <h1 id="page-title">Hindi to English</h1>
          </div>
        </header>

        <form onSubmit={translate}>
          <div className="language-row">
            <div className="language-pill">
              <span className="flag">🇮🇳</span>
              Hindi
            </div>
            <span className="arrow" aria-hidden="true">→</span>
            <div className="language-pill">
              <span className="flag">🇬🇧</span>
              English
            </div>
          </div>

          <div className="text-grid">
            <div className="text-panel">
              <label htmlFor="hindi">Hindi text</label>
              <textarea
                id="hindi"
                value={hindiText}
                onChange={(event) => setHindiText(event.target.value)}
                maxLength={MAX_LENGTH}
                placeholder="यहाँ हिंदी में लिखें..."
                disabled={isLoading}
              />
              <div className="panel-footer">
                <span>{hindiText.length} / {MAX_LENGTH}</span>
                <button className="text-button" type="button" onClick={clearText} disabled={!hindiText && !englishText}>
                  Clear
                </button>
              </div>
            </div>

            <div className="text-panel">
              <label htmlFor="english">English translation</label>
              <textarea
                id="english"
                value={englishText}
                placeholder="Your translation will appear here..."
                readOnly
              />
              <div className="panel-footer">
                <span>{englishText ? `${englishText.length} characters` : ""}</span>
                <button className="text-button" type="button" onClick={copyTranslation} disabled={!englishText}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>

          {error && <div className="error" role="alert">{error}</div>}

          <button className="translate-button" type="submit" disabled={isLoading || !hindiText.trim()}>
            {isLoading ? <><span className="spinner" /> Translating...</> : "Translate to English"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default App;
