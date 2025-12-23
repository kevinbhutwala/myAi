"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styled, { createGlobalStyle, keyframes } from "styled-components";

/* --- 1. GLOBAL STYLES --- */
const GlobalStyle = createGlobalStyle`
  :root {
    --bg: #020617;
    --card: rgba(15, 23, 42, 0.6);
    --accent: #6366f1;
    --accent-glow: rgba(99, 102, 241, 0.4);
    --border: rgba(255, 255, 255, 0.08);
    --vscode-keyword: #c678dd;
    --vscode-func: #61afef;
    --vscode-string: #98c379;
  }
  body {
    margin: 0; padding: 0;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    background-color: var(--bg);
    color: #f8fafc;
    overflow-x: hidden;
  }
  * { box-sizing: border-box; }
`;

export default function NativeGenStudio() {
  const [mode, setMode] = useState("image");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); // NEW: Error state
  const [code, setCode] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [previewFromAI, setPreviewFromAI] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const fileToBase64 = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });

  const generate = async () => {
    if (loading) return;
    if (!image && !prompt.trim()) return;

    setLoading(true);
    setError(null);
    setCode("");

    try {
      const payload = { provider: "gemini" };
      if (image) {
        payload.type = "image";
        payload.image = await fileToBase64(image);
      } else {
        payload.type = "text";
        payload.prompt = prompt.trim();
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 429) {
        throw new Error("Rate limit exceeded. Please wait a moment before retrying.");
      }

      if (!res.ok) throw new Error("Server error occurred.");

      const data = await res.json();
      setCode(data.code?.replace(/```[a-z]*|```/gi, "").trim() || "// No output");
      setPreviewFromAI(data.previewImage || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <GlobalStyle />
      <StudioContainer>
        <OrbitGlow />

        {/* HEADER */}
        <Header initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <LogoWrapper>
            <BrandHex />
            <BrandInfo>
              <BrandName>NativeGen</BrandName>
              <BrandStatus><StatusDot />Studio v3.0</BrandStatus>
            </BrandInfo>
          </LogoWrapper>

          <ControlCenter>
            <ModeTabGroup>
              <Tab active={mode === "image"} onClick={() => setMode("image")}><span>Visual</span></Tab>
              <Tab active={mode === "text"} onClick={() => setMode("text")}><span>Prompt</span></Tab>
              <TabHighlight animate={{ x: mode === "image" ? 0 : 80 }} />
            </ModeTabGroup>
          </ControlCenter>
        </Header>

        {/* MAIN UI */}
        <LayoutGrid>
          {/* INPUT AREA */}
          <Panel area="top">
            <LabelRow>
              <Label>01. Input Configuration</Label>
              {error && <ErrorBadge initial={{ scale: 0 }} animate={{ scale: 1 }}>⚠️ {error}</ErrorBadge>}
            </LabelRow>

            <AnimatePresence mode="wait">
              {mode === "image" ? (
                <UploadView key="img" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <input type="file" id="up" hidden onChange={handleImageUpload} accept="image/*" />
                  <DropZone htmlFor="up" hasImage={!!imagePreview}>
                    {imagePreview ? (
                      <ImageContainer>
                        <FullImagePreview src={imagePreview} />
                        <ImageOverlay><span>Change Image</span></ImageOverlay>
                      </ImageContainer>
                    ) : (
                      <EmptyState>
                        <div className="icon-ring">📸</div>
                        <UploadText>
                          <h4>Upload UI Layout</h4>
                          <p>PNG or JPG supported</p>
                        </UploadText>
                      </EmptyState>
                    )}
                  </DropZone>
                </UploadView>
              ) : (
                <PromptArea 
                  placeholder="Describe your interface..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              )}
            </AnimatePresence>

            <GenerateButton onClick={generate} disabled={loading} whileTap={{ scale: 0.98 }}>
              {loading ? <Spinner /> : error ? "Try Again Now" : "Generate Architecture"}
            </GenerateButton>
          </Panel>

          {/* CODE OUTPUT */}
          <Panel area="code">
            <HeaderRow>
              <Label>02. Source Architecture</Label>
              <CopyBtn onClick={() => {navigator.clipboard.writeText(code); alert("Copied!");}}>Copy</CopyBtn>
            </HeaderRow>
            <EditorBox>
              <LineNumbers>
                {(code || " ").split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
              </LineNumbers>
              <CodePre>
                <code dangerouslySetInnerHTML={{ 
                  __html: code 
                    ? code.replace(/\b(import|export|default|function|const|return|styles)\b/g, '<span class="keyword">$1</span>')
                    : "// Waiting for architect..."
                }} />
              </CodePre>
            </EditorBox>
          </Panel>

          {/* PREVIEW */}
          <Panel area="preview">
            <Label>03. Live Preview</Label>
            <PhoneFrame>
              <Screen>
                {previewFromAI ? (
                  <img src={previewFromAI} alt="AI Result" />
                ) : imagePreview ? (
                  <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                    <img src={imagePreview} alt="Target" style={{ opacity: loading ? 0.3 : 1, width: '100%', height: '100%', objectFit: 'contain' }} />
                    {loading && <LoaderWrap><Spinner /></LoaderWrap>}
                  </div>
                ) : (
                  <div style={{ color: '#1e293b', fontSize: '10px', fontWeight: '800' }}>STANDBY</div>
                )}
              </Screen>
            </PhoneFrame>
          </Panel>
        </LayoutGrid>

        <Footer>Design by <a href="https://portfolio-git-main-kevin-bhutwalas-projects.vercel.app/about">Kevin Bhutwala</a></Footer>
      </StudioContainer>
    </>
  );
}

/* --- STYLED COMPONENTS --- */

const StudioContainer = styled.div` max-width: 1400px; margin: 0 auto; padding: 40px 20px; display: flex; flex-direction: column; gap: 30px; `;
const Header = styled(motion.header)` display: flex; justify-content: space-between; align-items: center; @media (max-width: 768px) { flex-direction: column; gap: 20px; } `;

const LayoutGrid = styled.main`
  display: grid;
  gap: 24px;
  grid-template-areas: "top top" "code preview";
  grid-template-columns: 1fr 340px;
  @media (max-width: 1024px) { grid-template-areas: "top" "code" "preview"; grid-template-columns: 1fr; }
`;

const Panel = styled.div`
  grid-area: ${p => p.area};
  background: var(--card); border: 1px solid var(--border); border-radius: 28px;
  padding: 24px; backdrop-filter: blur(20px); display: flex; flex-direction: column;
`;

const TopZone = styled.section` display: flex; justify-content: center; `;
const LabelRow = styled.div` display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; `;
const Label = styled.h3` font-size: 11px; text-transform: uppercase; color: #475563; letter-spacing: 1px; margin: 0; `;
const ErrorBadge = styled(motion.div)` background: rgba(239, 68, 68, 0.1); color: #f87171; padding: 4px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid rgba(239, 68, 68, 0.2); `;

const UploadView = styled(motion.div)` height: 300px; margin-bottom: 20px; `;
const DropZone = styled.label`
  display: flex; width: 100%; height: 100%; border: 2px dashed ${p => p.hasImage ? "var(--accent)" : "#1e293b"};
  border-radius: 20px; cursor: pointer; overflow: hidden; background: rgba(0,0,0,0.2); transition: 0.3s;
  &:hover { border-color: var(--accent); }
`;
const ImageContainer = styled.div` width: 100%; height: 100%; position: relative; `;
const FullImagePreview = styled.img` width: 100%; height: 100%; object-fit: contain; padding: 15px; `;
const ImageOverlay = styled.div` position: absolute; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; opacity: 0; transition: 0.3s; &:hover { opacity: 1; } span { background: var(--accent); padding: 6px 15px; border-radius: 20px; font-size: 12px; font-weight: 700; } `;

const PromptArea = styled.textarea` width: 100%; height: 300px; background: #0d1117; border: 1px solid #1e293b; border-radius: 20px; padding: 20px; color: white; resize: none; outline: none; margin-bottom: 20px; `;

const GenerateButton = styled(motion.button)`
  width: 100%; padding: 18px; border-radius: 16px; border: none;
  background: linear-gradient(135deg, #6366f1, #a855f7); color: white; font-weight: 800; cursor: pointer;
  box-shadow: 0 10px 20px -5px var(--accent-glow);
`;

const EditorBox = styled.div` flex: 1; background: #0d1117; border-radius: 20px; display: flex; overflow: auto; border: 1px solid #1e293b; min-height: 500px; `;
const LineNumbers = styled.div` padding: 20px 10px; width: 45px; background: rgba(0,0,0,0.2); color: #334155; text-align: right; font-size: 12px; line-height: 1.6; border-right: 1px solid rgba(255,255,255,0.05); `;
const CodePre = styled.pre` margin: 0; padding: 20px; color: #abb2bf; font-size: 14px; line-height: 1.6; .keyword { color: var(--vscode-keyword); } `;

const PhoneFrame = styled.div` width: 280px; height: 560px; background: #000; border: 10px solid #1e293b; border-radius: 45px; margin: 20px auto; padding: 10px; position: relative; `;
const Screen = styled.div` width: 100%; height: 100%; background: #020617; border-radius: 30px; overflow: hidden; display: flex; align-items: center; justify-content: center; `;
const LoaderWrap = styled.div` position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5); `;

const HeaderRow = styled.div` display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; `;
const CopyBtn = styled.button` background: #1e293b; border: none; color: #94a3b8; padding: 5px 12px; border-radius: 8px; cursor: pointer; font-size: 11px; `;

const LogoWrapper = styled.div` display: flex; align-items: center; gap: 12px; `;
const BrandHex = styled.div` width: 38px; height: 38px; background: var(--accent); clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%); `;
const BrandInfo = styled.div` display: flex; flex-direction: column; `;
const BrandName = styled.h1` margin: 0; font-size: 22px; font-weight: 900; `;
const BrandStatus = styled.div` font-size: 10px; color: var(--accent); font-weight: 800; display: flex; align-items: center; gap: 5px; `;
const StatusDot = styled.div` width: 6px; height: 6px; background: #22d3ee; border-radius: 50%; animation: blink 2s infinite; @keyframes blink { 0%, 100% { opacity: 1 } 50% { opacity: 0.3 } } `;

const ControlCenter = styled.div` display: flex; gap: 10px; `;
const ModeTabGroup = styled.div` background: #1e293b; padding: 4px; border-radius: 12px; display: flex; position: relative; width: 168px; `;
const Tab = styled.button` flex: 1; background: none; border: none; color: ${p => p.active ? "#fff" : "#64748b"}; font-weight: 700; font-size: 13px; padding: 8px 0; cursor: pointer; z-index: 2; `;
const TabHighlight = styled(motion.div)` position: absolute; top: 4px; bottom: 4px; left: 4px; width: 80px; background: #334155; border-radius: 8px; z-index: 1; `;

const OrbitGlow = styled.div` position: fixed; inset: 0; z-index: -1; background: radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.08), transparent 70%); `;
const Footer = styled.footer` text-align: center; margin-top: 40px; font-size: 12px; color: #334155; a { color: #6366f1; text-decoration: none; } `;
const EmptyState = styled.div` margin: auto; text-align: center; .icon-ring { font-size: 32px; margin-bottom: 10px; } `;
const UploadText = styled.div` h4 { margin: 0; font-size: 15px; } p { margin: 5px 0 0; font-size: 12px; color: #4b5563; } `;
const Spinner = () => <div style={{width: 20, height: 20, border: '3px solid #fff3', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite'}} />;