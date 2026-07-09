import React, { useState } from 'react';

export default function Popup() {
  const [activeTab, setActiveTab] = useState<'decoder' | 'settings'>('decoder');

  return (
    <div style={styles.container}>
      <style>{globalStyles}</style>
      
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logoContainer}>
          <div style={styles.logoIcon}>RS</div>
          <div style={styles.logoText}>
            <span style={styles.logoMain}>RawSight</span>
            <span style={styles.logoSub}>Solana Decoder</span>
          </div>
        </div>
        <div style={styles.badge}>Local-First</div>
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
              RawSight is monitoring Solana transaction signing requests. Trigger a transaction from any dApp to see the parsed instructions here.
            </p>
            <div style={styles.featureList}>
              <div style={styles.featureItem}>
                <div style={styles.featureIcon}>🔍</div>
                <div>
                  <h4 style={styles.featureTitle}>Deep Instruction Parsing</h4>
                  <p style={styles.featureDetail}>Decode IDL, Anchor, and custom program accounts.</p>
                </div>
              </div>
              <div style={styles.featureItem}>
                <div style={styles.featureIcon}>🛡️</div>
                <div>
                  <h4 style={styles.featureTitle}>Simulated Security Check</h4>
                  <p style={styles.featureDetail}>Identify changes in balances and writable states.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Configuration</h3>
            <div style={styles.settingGroup}>
              <label style={styles.label}>Local IDL Repository</label>
              <input 
                type="text" 
                placeholder="s:\antigravity\rawsight\idls" 
                style={styles.input} 
                readOnly 
              />
            </div>
            <div style={styles.settingGroup}>
              <label style={styles.label}>Network Environment</label>
              <select style={styles.select} disabled>
                <option>Mainnet-Beta (Local Node)</option>
                <option>Devnet</option>
              </select>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <span>v0.1.0 (Scaffolded)</span>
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
    font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: #080710;
    color: #f3f4f6;
  }
  input, select, button {
    font-family: inherit;
  }
`;

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '380px',
    minHeight: '480px',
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
    fontSize: '10px',
    color: '#94A3B8',
    fontWeight: 400,
  },
  badge: {
    fontSize: '11px',
    fontWeight: 600,
    backgroundColor: 'rgba(20, 241, 149, 0.15)',
    color: '#14F195',
    padding: '4px 8px',
    borderRadius: '12px',
    border: '1px solid rgba(20, 241, 149, 0.3)',
  },
  tabs: {
    display: 'flex',
    backgroundColor: '#131324',
    borderRadius: '8px',
    padding: '3px',
    marginBottom: '20px',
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
    border: '1px solid #1E1E38',
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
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
    fontSize: '14px',
    fontWeight: 600,
    color: '#F8FAFC',
  },
  cardDesc: {
    fontSize: '12px',
    color: '#94A3B8',
    lineHeight: '1.5',
  },
  featureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '4px',
    borderTop: '1px solid #1E1E38',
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
    color: '#64748B',
  },
  settingGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    backgroundColor: '#090912',
    border: '1px solid #1E1E38',
    borderRadius: '6px',
    padding: '8px 12px',
    color: '#F8FAFC',
    fontSize: '12px',
    fontFamily: "'JetBrains Mono', monospace",
  },
  select: {
    backgroundColor: '#090912',
    border: '1px solid #1E1E38',
    borderRadius: '6px',
    padding: '8px 12px',
    color: '#F8FAFC',
    fontSize: '12px',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px',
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
