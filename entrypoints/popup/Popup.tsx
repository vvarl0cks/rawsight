import React, { useState, useEffect } from 'react';
import { PublicKey } from '@solana/web3.js';

export default function Popup() {
  const [activeTab, setActiveTab] = useState<'decoder' | 'settings'>('decoder');
  
  // Site toggle state
  const [currentDomain, setCurrentDomain] = useState<string>('');
  const [isSiteEnabled, setIsSiteEnabled] = useState<boolean>(true);
  
  // Custom RPC state
  const [rpcUrlInput, setRpcUrlInput] = useState<string>('');
  const [rpcSaveStatus, setRpcSaveStatus] = useState<string>('');
  
  // Custom IDL state
  const [programIdInput, setProgramIdInput] = useState<string>('');
  const [idlJsonInput, setIdlJsonInput] = useState<string>('');
  const [idlUploadStatus, setIdlUploadStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load configuration and active tab domain on mount
  useEffect(() => {
    // 1. Get current active tab's domain
    if (typeof browser !== 'undefined' && browser.tabs) {
      browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
        const urlStr = tabs[0]?.url;
        if (urlStr) {
          try {
            const url = new URL(urlStr);
            const domain = url.hostname;
            setCurrentDomain(domain);
            
            // Fetch disabled list to determine if current domain is enabled
            storage.getItem<string[]>('sync:disabledSites').then((disabledList) => {
              const list = disabledList || [];
              setIsSiteEnabled(!list.includes(domain));
            });
          } catch (e) {
            // Invalid URL (e.g. chrome://)
            setCurrentDomain('');
          }
        }
      });
    }

    // 2. Fetch current custom RPC Url
    storage.getItem<string>('sync:rpcUrl').then((storedRpc) => {
      if (storedRpc) {
        setRpcUrlInput(storedRpc);
      } else {
        const defaultRpc = import.meta.env.VITE_SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
        if (!defaultRpc.includes('YOUR_API_KEY')) {
          setRpcUrlInput(defaultRpc);
        }
      }
    });
  }, []);

  // Save RPC URL configuration
  const handleSaveRpc = async () => {
    try {
      if (rpcUrlInput.trim() !== '') {
        new URL(rpcUrlInput);
      }
      await storage.setItem('sync:rpcUrl', rpcUrlInput.trim());
      setRpcSaveStatus('Saved successfully!');
      setTimeout(() => setRpcSaveStatus(''), 2000);
    } catch (err) {
      setRpcSaveStatus('Error: Invalid URL format');
      setTimeout(() => setRpcSaveStatus(''), 3000);
    }
  };

  // Toggle active status for current domain
  const handleToggleSite = async () => {
    if (!currentDomain) return;
    
    const disabledList = (await storage.getItem<string[]>('sync:disabledSites')) || [];
    let newList: string[];
    
    if (isSiteEnabled) {
      // Disable the site: add to disabledSites
      if (!disabledList.includes(currentDomain)) {
        newList = [...disabledList, currentDomain];
      } else {
        newList = disabledList;
      }
      setIsSiteEnabled(false);
    } else {
      // Enable the site: remove from disabledSites
      newList = disabledList.filter((d) => d !== currentDomain);
      setIsSiteEnabled(true);
    }
    
    await storage.setItem('sync:disabledSites', newList);
    
    // Reload active tab to apply changes immediately
    if (typeof browser !== 'undefined' && browser.tabs) {
      browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
        const tabId = tabs[0]?.id;
        if (tabId) {
          browser.tabs.reload(tabId);
        }
      });
    }
  };

  // Handle file import for custom IDL
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        setIdlJsonInput(result);
      }
    };
    reader.readAsText(file);
  };

  // Upload and Cache Custom IDL
  const handleUploadIdl = async () => {
    setIdlUploadStatus(null);
    const pid = programIdInput.trim();
    const idlStr = idlJsonInput.trim();

    if (!pid) {
      setIdlUploadStatus({ type: 'error', message: 'Program ID is required' });
      return;
    }

    if (!idlStr) {
      setIdlUploadStatus({ type: 'error', message: 'IDL JSON is required' });
      return;
    }

    // 1. Validate Program ID address
    try {
      new PublicKey(pid);
    } catch (err) {
      setIdlUploadStatus({ type: 'error', message: 'Invalid Solana address format for Program ID' });
      return;
    }

    // 2. Validate JSON structure
    let idlObj: any;
    try {
      idlObj = JSON.parse(idlStr);
      if (typeof idlObj !== 'object' || idlObj === null) {
        throw new Error('Must be an object');
      }
    } catch (err) {
      setIdlUploadStatus({ type: 'error', message: 'Invalid JSON format' });
      return;
    }

    // 3. Save to manual IDL cache (using local storage with far-future TTL)
    try {
      const key = `idl_${pid}`;
      const entry = {
        idl: idlObj,
        timestamp: 9999999999999, // far-future (year 2286) to bypass TTL
      };
      
      if (typeof browser !== 'undefined' && browser.storage) {
        await browser.storage.local.set({ [key]: entry });
        setIdlUploadStatus({ type: 'success', message: 'Custom IDL saved to local cache!' });
        setProgramIdInput('');
        setIdlJsonInput('');
      } else {
        throw new Error('Extension storage API unavailable');
      }
    } catch (err: any) {
      setIdlUploadStatus({ type: 'error', message: `Failed to save IDL: ${err.message || err}` });
    }
  };

  return (
    <div style={styles.container}>
      <style>{globalStyles}</style>
      
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logoContainer}>
          <div style={styles.logoIcon}>RS</div>
          <div style={styles.logoText}>
            <span style={styles.logoMain}>RawSight</span>
            <span style={styles.logoSub}>Solana Instruction Decoder</span>
          </div>
        </div>
        <div style={styles.badge}>v0.5.0</div>
      </header>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button 
          style={{...styles.tab, ...(activeTab === 'decoder' ? styles.activeTab : {})}} 
          onClick={() => setActiveTab('decoder')}
        >
          Decoder
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === 'settings' ? styles.activeTab : {})}} 
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
      </div>

      {/* Content */}
      <main style={styles.mainContent}>
        {activeTab === 'decoder' ? (
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.pulseDot}></span>
              <span style={styles.cardTitle}>Listening for Transactions...</span>
            </div>
            <p style={styles.cardDesc}>
              RawSight is running in the background and monitoring transaction signing requests locally. 
              Trigger any swap, mint, or transfer from a dApp page to analyze raw instruction payloads.
            </p>
            <div style={styles.featureList}>
              <div style={styles.featureItem}>
                <div style={styles.featureIcon}>🔍</div>
                <div>
                  <h4 style={styles.featureTitle}>Deep Instruction Parsing</h4>
                  <p style={styles.featureDetail}>Differentiate program names, instructions, signer roles, and arguments.</p>
                </div>
              </div>
              <div style={styles.featureItem}>
                <div style={styles.featureIcon}>🛡️</div>
                <div>
                  <h4 style={styles.featureTitle}>Zero-Knowledge & Offline</h4>
                  <p style={styles.featureDetail}>No keys, seeds, or payloads ever leave your browser. Fully local execution.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Site Enable/Disable Toggle */}
            {currentDomain && (
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>Site Permission</h3>
                <div style={styles.toggleRow}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '80%' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{currentDomain}</span>
                    <span style={{ fontSize: '10px', color: '#94a3b8' }}>
                      {isSiteEnabled ? 'RawSight is active on this site' : 'RawSight is disabled on this site'}
                    </span>
                  </div>
                  <label className="rawsight-switch">
                    <input 
                      type="checkbox" 
                      checked={isSiteEnabled} 
                      onChange={handleToggleSite} 
                    />
                    <span className="rawsight-slider"></span>
                  </label>
                </div>
              </div>
            )}

            {/* Custom RPC Section */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Solana RPC Configuration</h3>
              <div style={styles.settingGroup}>
                <label style={styles.label}>Custom RPC URL</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    type="text" 
                    value={rpcUrlInput} 
                    onChange={(e) => setRpcUrlInput(e.target.value)}
                    placeholder="https://api.mainnet-beta.solana.com" 
                    style={{ ...styles.input, flex: 1 }} 
                  />
                  <button style={styles.saveBtn} onClick={handleSaveRpc}>Save</button>
                </div>
                {rpcSaveStatus && (
                  <p style={{
                    fontSize: '11px', 
                    color: rpcSaveStatus.includes('Error') ? '#ef4444' : '#10b981',
                    marginTop: '2px'
                  }}>
                    {rpcSaveStatus}
                  </p>
                )}
              </div>
            </div>

            {/* Custom IDL Upload Section */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Cache Custom IDL</h3>
              <p style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>
                Cache custom Anchor IDL JSON objects for unverified, local, or custom programs to support decoding.
              </p>
              
              <div style={styles.settingGroup}>
                <label style={styles.label}>Program ID Address</label>
                <input 
                  type="text" 
                  value={programIdInput}
                  onChange={(e) => setProgramIdInput(e.target.value)}
                  placeholder="e.g. Orca, Raydium or your custom contract address"
                  style={styles.input} 
                />
              </div>

              <div style={styles.settingGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={styles.label}>IDL JSON Schema</label>
                  <label style={styles.fileLabel}>
                    Import File
                    <input 
                      type="file" 
                      accept=".json" 
                      onChange={handleFileChange} 
                      style={{ display: 'none' }} 
                    />
                  </label>
                </div>
                <textarea 
                  value={idlJsonInput}
                  onChange={(e) => setIdlJsonInput(e.target.value)}
                  placeholder='Paste Anchor IDL JSON object here...'
                  style={styles.textarea}
                />
              </div>

              <button style={styles.uploadBtn} onClick={handleUploadIdl}>
                Upload & Cache IDL
              </button>

              {idlUploadStatus && (
                <div style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  marginTop: '4px',
                  backgroundColor: idlUploadStatus.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  color: idlUploadStatus.type === 'success' ? '#10b981' : '#f87171',
                  border: `1px solid ${idlUploadStatus.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                }}>
                  {idlUploadStatus.message}
                </div>
              )}
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <span>RawSight Local-First Security</span>
        <a href="https://github.com/vvarl0cks/rawsight" target="_blank" rel="noreferrer" style={styles.link}>
          GitHub
        </a>
      </footer>
    </div>
  );
}

const globalStyles = `
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background-color: #080710;
    color: #f3f4f6;
  }
  input, select, button, textarea {
    font-family: inherit;
  }

  /* Custom Toggle Switch classes */
  .rawsight-switch {
    position: relative;
    display: inline-block;
    width: 38px;
    height: 20px;
  }
  .rawsight-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  .rawsight-slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #1e1e38;
    transition: .3s;
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  .rawsight-slider:before {
    position: absolute;
    content: "";
    height: 14px;
    width: 14px;
    left: 3px;
    bottom: 2px;
    background-color: #a1a1aa;
    transition: .3s;
    border-radius: 50%;
  }
  .rawsight-switch input:checked + .rawsight-slider {
    background-color: rgba(20, 241, 149, 0.2);
    border-color: rgba(20, 241, 149, 0.4);
  }
  .rawsight-switch input:checked + .rawsight-slider:before {
    background-color: #14F195;
    transform: translateX(18px);
  }
`;

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '380px',
    minHeight: '520px',
    backgroundColor: '#0A0A14',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    color: '#E2E8F0',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #9945FF 0%, #14F195 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    color: '#000000',
    fontSize: '14px',
    boxShadow: '0 0 15px rgba(20, 241, 149, 0.3)',
  },
  logoText: {
    display: 'flex',
    flexDirection: 'column',
  },
  logoMain: {
    fontSize: '18px',
    fontWeight: 800,
    letterSpacing: '0.5px',
    background: 'linear-gradient(90deg, #FFFFFF 0%, #CBD5E1 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  logoSub: {
    fontSize: '9px',
    color: '#94A3B8',
    fontWeight: 400,
  },
  badge: {
    fontSize: '11px',
    fontWeight: 600,
    backgroundColor: 'rgba(153, 69, 255, 0.15)',
    color: '#c084fc',
    padding: '4px 8px',
    borderRadius: '12px',
    border: '1px solid rgba(153, 69, 255, 0.3)',
  },
  tabs: {
    display: 'flex',
    backgroundColor: '#131324',
    borderRadius: '8px',
    padding: '3px',
    marginBottom: '16px',
  },
  tab: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#94A3B8',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    borderRadius: '6px',
    transition: 'all 0.2s ease',
  },
  activeTab: {
    backgroundColor: '#1E1E38',
    color: '#FFFFFF',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '20px',
  },
  card: {
    backgroundColor: '#111122',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#14F195',
    boxShadow: '0 0 8px #14F195',
  },
  cardTitle: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#F8FAFC',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  cardDesc: {
    fontSize: '12px',
    color: '#a1a1aa',
    lineHeight: '1.5',
  },
  featureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '4px',
    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
    paddingTop: '12px',
  },
  featureItem: {
    display: 'flex',
    gap: '10px',
    alignItems: 'flex-start',
  },
  featureIcon: {
    fontSize: '16px',
    marginTop: '2px',
  },
  featureTitle: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#E2E8F0',
  },
  featureDetail: {
    fontSize: '11px',
    color: '#71717a',
  },
  settingGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '10px',
    fontWeight: 700,
    color: '#71717a',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    backgroundColor: '#090912',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '6px',
    padding: '8px 12px',
    color: '#F8FAFC',
    fontSize: '12px',
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  textarea: {
    backgroundColor: '#090912',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '6px',
    padding: '8px 12px',
    color: '#38bdf8',
    fontSize: '11px',
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    height: '100px',
    resize: 'none',
    whiteSpace: 'pre',
    overflow: 'auto',
  },
  saveBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#fff',
    fontSize: '12px',
    fontWeight: 600,
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  uploadBtn: {
    background: 'linear-gradient(135deg, #9945FF 0%, #14F195 100%)',
    border: 'none',
    color: '#000',
    fontSize: '12px',
    fontWeight: 700,
    padding: '10px',
    borderRadius: '6px',
    cursor: 'pointer',
    marginTop: '6px',
    boxShadow: '0 4px 12px rgba(153, 69, 255, 0.25)',
  },
  fileLabel: {
    fontSize: '10px',
    fontWeight: 700,
    color: '#9945FF',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  toggleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '4px 0',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '10px',
    color: '#475569',
    borderTop: '1px solid #131324',
    paddingTop: '12px',
  },
  link: {
    color: '#9945FF',
    textDecoration: 'none',
    fontWeight: 600,
  }
};
